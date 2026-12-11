// E1 Fundação do app: layout, rotas protegidas, store com localStorage e restauração dos dados.
import { test, expect } from '@playwright/test'
import AxeBuilder from '@axe-core/playwright'
import { CELULAR, DESKTOP, capturar, coletarErros, entrarComo, esperarStore, hindDisponivel, resetarDados } from './helpers.js'

let erros

test.beforeEach(async ({ page }) => {
  erros = coletarErros(page)
  await resetarDados(page)
})

test.afterEach(async () => {
  expect(erros, 'sem erros no console do navegador').toEqual([])
})

test('entrada lista os alunos de exemplo com a fonte Hind declarada', async ({ page }) => {
  await page.goto('/login')
  await expect(page.getByRole('heading', { name: 'Entrar no Degrau' })).toBeVisible()
  for (const nome of ['Ana Beatriz Souza Lima', 'Bruno Henrique Carvalho', 'Carla Menezes Duarte']) {
    await expect(page.getByRole('button', { name: new RegExp(nome) })).toBeVisible()
  }
  const fonte = await page.evaluate(() => getComputedStyle(document.body).fontFamily)
  expect(fonte).toMatch(/^"?Hind"?/)
  await capturar(page, 'e1-login')
})

test('a fonte Hind carrega do Google Fonts', async ({ page }) => {
  await page.goto('/login')
  test.skip(!(await hindDisponivel(page)), 'sem rede para o Google Fonts')
  expect(await page.evaluate(() => document.fonts.check('600 16px Hind'))).toBe(true)
})

test('rotas protegidas: sem sessão tudo vai para /login', async ({ page }) => {
  for (const rota of ['/', '/area', '/trilha', '/vagas', '/vagas/vaga-stub', '/perfil', '/rota-que-nao-existe']) {
    await page.goto(rota)
    await expect(page, `${rota} sem sessão`).toHaveURL(/\/login$/)
  }
})

test('rotas protegidas: aluno sem área vai para /area, exceto /perfil e /vagas', async ({ page }) => {
  await entrarComo(page, 'ana', '/')
  await expect(page).toHaveURL(/\/area$/)
  await page.goto('/trilha')
  await expect(page).toHaveURL(/\/area$/)
  await page.goto('/perfil')
  await expect(page).toHaveURL(/\/perfil$/)
  await page.goto('/vagas')
  await expect(page).toHaveURL(/\/vagas$/)
})

test('entrar pela tela de entrada volta para a rota pedida', async ({ page }) => {
  await page.goto('/perfil')
  await expect(page).toHaveURL(/\/login$/)
  await page.getByRole('button', { name: /Bruno Henrique Carvalho/ }).click()
  await expect(page).toHaveURL(/\/perfil$/)
  await expect(page.getByTestId('perfil-ativo')).toContainText('Bruno Henrique Carvalho')
})

test('navega por todas as rotas pela barra lateral', async ({ page }) => {
  await entrarComo(page, 'bruno', '/')
  const nav = page.getByRole('navigation', { name: 'Principal' })
  const header = page.getByTestId('titulo-pagina')
  await expect(page.getByTestId('perfil-ativo')).toContainText('Bruno Henrique Carvalho')
  await expect(page.getByTestId('perfil-ativo')).toContainText('Web')
  await expect(header).toHaveText('Início')
  await capturar(page, 'e1-inicio')

  const paginas = [
    { link: 'Área', url: /\/area$/, titulo: 'Escolha de área', captura: 'e1-area' },
    { link: 'Trilha', url: /\/trilha$/, titulo: 'Trilha de conhecimento', captura: 'e1-trilha' },
    { link: 'Vagas', url: /\/vagas$/, titulo: 'Mapa de vagas', captura: 'e1-vagas' },
    { link: 'Perfil', url: /\/perfil$/, titulo: 'Perfil', captura: 'e1-perfil' },
    { link: 'Início', url: /\/$/, titulo: 'Início' },
  ]
  for (const p of paginas) {
    await nav.getByRole('link', { name: p.link }).click()
    await expect(page).toHaveURL(p.url)
    await expect(header).toHaveText(p.titulo)
    await expect(nav.getByRole('link', { name: p.link })).toHaveAttribute('aria-current', 'page')
    if (p.captura) await capturar(page, p.captura)
  }

  await nav.getByRole('link', { name: 'Vagas' }).click()
  // E6: o cartão da lista abre o resumo; o link "Ver detalhes" leva ao detalhe
  await page.locator('[data-vaga]').first().click()
  await page.locator('[data-resumo-lista]').getByRole('link', { name: /Ver detalhes/ }).click()
  await expect(page).toHaveURL(/\/vagas\/[^/]+$/)
  await expect(header).toHaveText('Detalhe da vaga')
  await capturar(page, 'e1-vaga-detalhe')

  await page.goto('/vagas/nao-existe')
  await expect(page.getByText('Vaga não encontrada')).toBeVisible()
})

test('grava na store e a alteração sobrevive ao recarregamento', async ({ page }) => {
  // pela interface: Ana escolhe uma área
  await entrarComo(page, 'ana', '/area')
  await page.locator('[data-area-card]').first().getByRole('button', { name: 'Selecionar' }).click()
  await expect(page).toHaveURL(/\/trilha$/)
  await page.reload()
  await esperarStore(page)
  await expect(page).toHaveURL(/\/trilha$/)
  await expect(page.getByTestId('perfil-ativo')).toContainText('Ana Beatriz Souza Lima')
  const areaId = await page.evaluate(() => window.degrauStore.getState().alunos.ana.areaId)
  expect(areaId).toBeTruthy()

  // pelas ações da store: histórico, bairro, vaga salva e candidatura
  await page.evaluate(() => {
    const s = window.degrauStore.getState()
    const vagaId = s.catalogo.vagas[0].id
    s.definirDisciplina('ana', 'IMD1012', 'andamento')
    s.definirBairro('ana', 'tirol')
    s.alternarVagaSalva('ana', vagaId)
    s.registrarCandidatura('ana', vagaId)
  })
  await page.reload()
  await esperarStore(page)
  const ana = await page.evaluate(() => window.degrauStore.getState().alunos.ana)
  expect(ana.historico).toContainEqual({ codigo: 'IMD1012', periodo: '2026.2', situacao: 'andamento' })
  expect(ana.bairro).toBe('tirol')
  expect(ana.vagasSalvas).toHaveLength(1)
  expect(ana.candidaturas).toHaveLength(1)

  // o que foi gravado aparece na tela depois do reload
  await page.goto('/perfil')
  await expect(page.locator('[data-codigo="IMD1012"]')).toContainText('Em andamento')
  await page.goto('/vagas')
  await expect(page.getByRole('img', { name: 'Vaga salva' })).toBeVisible()

  // dados no localStorage com a chave e a versão do contrato
  const salvo = await page.evaluate(() => JSON.parse(localStorage.getItem('degrau-store')))
  expect(salvo.version).toBeGreaterThanOrEqual(1)
  expect(salvo.state.sessao.alunoId).toBe('ana')
  expect(salvo.state.catalogo).toBeUndefined()
})

test('restaurar dados de demonstração volta ao estado inicial', async ({ page }) => {
  await entrarComo(page, 'bruno', '/')
  await page.evaluate(() => {
    const s = window.degrauStore.getState()
    s.definirArea('bruno', null)
    s.definirBairro('bruno', 'ribeira')
    s.definirArea('carla', null)
  })
  await page.goto('/perfil')

  await page.getByRole('button', { name: 'Restaurar dados de demonstração' }).click()
  const dialogo = page.getByRole('dialog', { name: 'Restaurar dados de demonstração?' })
  await expect(dialogo).toBeVisible()
  await capturar(page, 'e1-restaurar', { fullPage: false })
  await dialogo.getByRole('button', { name: 'Restaurar dados' }).click()
  await expect(dialogo).toBeHidden()
  await expect(page.getByRole('status').filter({ hasText: 'Dados restaurados' })).toBeVisible()

  await page.reload()
  await esperarStore(page)
  const estado = await page.evaluate(() => {
    const { alunos, sessao } = window.degrauStore.getState()
    return { bruno: alunos.bruno, carla: alunos.carla, sessao }
  })
  expect(estado.bruno.areaId).toBe('web')
  expect(estado.bruno.bairro).not.toBe('ribeira')
  expect(estado.carla.areaId).toBe('dados')
  expect(estado.sessao.alunoId).toBe('bruno')
})

test('trocar perfil permite entrar como outro aluno', async ({ page }) => {
  await entrarComo(page, 'bruno', '/')
  // E3: "Trocar perfil" abre um diálogo com os alunos de exemplo (e "Sair")
  await page.getByRole('button', { name: 'Trocar perfil' }).click()
  await page.getByRole('dialog').getByRole('button', { name: /Carla Menezes Duarte/ }).click()
  await expect(page.getByTestId('perfil-ativo')).toContainText('Carla Menezes Duarte')
})

test('acessibilidade básica (axe) na entrada e no início', async ({ page }) => {
  await page.goto('/login')
  await page.evaluate(() => document.fonts.ready)
  let resultado = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa']).analyze()
  expect(resultado.violations.map((v) => `${v.id}: ${v.help}`)).toEqual([])

  await entrarComo(page, 'bruno', '/')
  resultado = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa']).analyze()
  expect(resultado.violations.map((v) => `${v.id}: ${v.help}`)).toEqual([])
})

test('celular: barra lateral vira gaveta', async ({ page }) => {
  await page.setViewportSize(CELULAR)
  await entrarComo(page, 'bruno', '/')
  await expect(page.getByRole('navigation', { name: 'Principal' })).toBeHidden()
  await capturar(page, 'e1-celular-inicio')
  await page.getByRole('button', { name: 'Abrir menu' }).click()
  const nav = page.getByRole('navigation', { name: 'Principal' })
  await expect(nav).toBeVisible()
  await capturar(page, 'e1-celular-menu', { fullPage: false })
  await nav.getByRole('link', { name: 'Perfil' }).click()
  await expect(page).toHaveURL(/\/perfil$/)
  await expect(nav).toBeHidden()
  await page.setViewportSize(DESKTOP)
})
