// E3 Acesso e perfis (UC 01): entrada encenada, "Entrar como…", sessão salva, troca de perfil e sair.
import { test, expect } from '@playwright/test'
import AxeBuilder from '@axe-core/playwright'
import { CELULAR, DESKTOP, capturar, coletarErros, entrarComo, esperarStore, resetarDados } from './helpers.js'

let erros

test.beforeEach(async ({ page }) => {
  erros = coletarErros(page)
  await resetarDados(page)
})

test.afterEach(async () => {
  expect(erros, 'sem erros no console do navegador').toEqual([])
})

const axe = async (page) => {
  const r = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa']).analyze()
  expect(r.violations.map((v) => `${v.id}: ${v.help}`)).toEqual([])
}

const sessaoSalva = (page) => page.evaluate(() => JSON.parse(localStorage.getItem('degrau-store'))?.state.sessao.alunoId ?? null)

test('tela de entrada lista os três alunos com período, bairro e área', async ({ page }) => {
  await page.goto('/login')
  await expect(page.getByRole('button', { name: 'Entrar com conta institucional' })).toBeVisible()
  await expect(page.getByRole('heading', { name: 'Entrar como…' })).toBeVisible()
  const lista = page.getByRole('list', { name: 'Alunos de exemplo' })
  await expect(lista.getByRole('button')).toHaveCount(3)

  const ana = lista.locator('[data-aluno="ana"]')
  await expect(ana).toContainText('Ana Beatriz Souza Lima')
  await expect(ana).toContainText('2º período')
  await expect(ana).toContainText('Alecrim')
  await expect(ana).toContainText('Sem área')
  await expect(lista.locator('[data-aluno="bruno"]')).toContainText('Lagoa Nova')
  await expect(lista.locator('[data-aluno="bruno"]')).toContainText('Desenvolvimento Web')
  await expect(lista.locator('[data-aluno="carla"]')).toContainText('Ponta Negra')
  await expect(lista.locator('[data-aluno="carla"]')).toContainText('Dados')
  await expect(page.getByRole('button', { name: 'Restaurar dados de demonstração' })).toBeVisible()

  await capturar(page, 'e3-login', { viewport: DESKTOP })
  await capturar(page, 'e3-login-celular', { viewport: CELULAR })
  await page.setViewportSize(DESKTOP)
  await axe(page)
})

test('entrada institucional é encenada: explica a demonstração e leva o foco à lista', async ({ page }) => {
  await page.goto('/login')
  await page.getByRole('button', { name: 'Entrar com conta institucional' }).click()
  await expect(page.locator('[data-passo="conectar"]')).toHaveAttribute('data-estado', /andamento|concluido/)
  await expect(page.getByTestId('aviso-demonstracao')).toContainText('Isto é uma demonstração', { timeout: 5000 })
  await expect(page.locator('[data-passo="conectar"]')).toHaveAttribute('data-estado', 'concluido')
  await expect(page.locator('[data-passo="vinculo"]')).toHaveAttribute('data-estado', 'demo')
  await expect(page.locator('[data-aluno="ana"]')).toBeFocused()
  await expect(page).toHaveURL(/\/login$/)
  await capturar(page, 'e3-entrada-institucional', { viewport: DESKTOP })
  await axe(page)

  // pelo teclado: Enter no aluno focado entra
  const bruno = page.getByRole('button', { name: /Bruno Henrique Carvalho/ })
  await bruno.focus()
  await expect(bruno).toBeFocused()
  await page.keyboard.press('Enter')
  await expect(page).toHaveURL(/\/$/)
  await expect(page.getByTestId('perfil-ativo')).toContainText('Bruno Henrique Carvalho')
})

test('entra como qualquer aluno; sem área vai direto para a escolha de área; sair encerra a sessão', async ({ page }) => {
  const casos = [
    { id: 'ana', nome: 'Ana Beatriz Souza Lima', url: /\/area$/ },
    { id: 'bruno', nome: 'Bruno Henrique Carvalho', url: /\/$/ },
    { id: 'carla', nome: 'Carla Menezes Duarte', url: /\/$/ },
  ]
  for (const c of casos) {
    await page.goto('/login')
    await page.locator(`[data-aluno="${c.id}"]`).click()
    await expect(page).toHaveURL(c.url)
    await expect(page.getByTestId('perfil-ativo')).toContainText(c.nome)
    expect(await sessaoSalva(page)).toBe(c.id)

    // a sessão sobrevive ao recarregamento
    await page.reload()
    await esperarStore(page)
    await expect(page.getByTestId('perfil-ativo')).toContainText(c.nome)

    await page.getByRole('button', { name: 'Trocar perfil' }).click()
    await page.getByRole('dialog').getByRole('button', { name: 'Sair' }).click()
    await expect(page).toHaveURL(/\/login$/)
    expect(await sessaoSalva(page)).toBeNull()
    await page.goto('/')
    await expect(page).toHaveURL(/\/login$/)
  }
})

test('trocar de perfil não perde os dados de cada aluno', async ({ page }) => {
  await entrarComo(page, 'bruno', '/vagas')
  const vagaId = await page.evaluate(() => {
    const s = window.degrauStore.getState()
    const vaga = s.catalogo.vagas.find((v) => !s.alunos.bruno.vagasSalvas.includes(v.id))
    s.definirBairro('bruno', 'ribeira')
    s.alternarVagaSalva('bruno', vaga.id)
    s.definirDisciplina('bruno', 'IMD0043', 'andamento')
    return vaga.id
  })

  // troca para Carla pelo cabeçalho, ficando na mesma tela
  await page.getByRole('button', { name: 'Trocar perfil' }).click()
  const dialogo = page.getByRole('dialog', { name: 'Trocar perfil' })
  await expect(dialogo).toBeVisible()
  await expect(dialogo.locator('[data-aluno="bruno"]')).toHaveAttribute('aria-disabled', 'true')
  await expect(dialogo.locator('[data-aluno="bruno"]')).toContainText('Perfil atual')
  await expect(dialogo.locator('[data-aluno="bruno"]')).toContainText('Ribeira')
  await capturar(page, 'e3-trocar-perfil', { viewport: DESKTOP, fullPage: false })
  await axe(page)
  await dialogo.locator('[data-aluno="carla"]').click()
  await expect(dialogo).toBeHidden()
  await expect(page).toHaveURL(/\/vagas$/)
  await expect(page.getByTestId('perfil-ativo')).toContainText('Carla Menezes Duarte')
  await page.evaluate(() => window.degrauStore.getState().definirBairro('carla', 'tirol'))

  // volta para Bruno e recarrega: a alteração continua
  await page.getByRole('button', { name: 'Trocar perfil' }).click()
  await dialogo.locator('[data-aluno="bruno"]').click()
  await expect(page.getByTestId('perfil-ativo')).toContainText('Bruno Henrique Carvalho')
  await page.reload()
  await esperarStore(page)
  await expect(page.getByTestId('perfil-ativo')).toContainText('Bruno Henrique Carvalho')
  const { bruno, carla, sessao } = await page.evaluate(() => {
    const { alunos, sessao } = window.degrauStore.getState()
    return { ...alunos, sessao }
  })
  expect(sessao.alunoId).toBe('bruno')
  expect(bruno.bairro).toBe('ribeira')
  expect(bruno.vagasSalvas).toContain(vagaId)
  expect(bruno.historico).toContainEqual({ codigo: 'IMD0043', periodo: '2026.2', situacao: 'andamento' })
  expect(carla.bairro).toBe('tirol')
  expect(carla.areaId).toBe('dados')

  // sair e entrar de novo também não perde nada
  await page.getByRole('button', { name: 'Trocar perfil' }).click()
  await dialogo.getByRole('button', { name: 'Sair' }).click()
  await page.locator('[data-aluno="bruno"]').click()
  const depois = await page.evaluate(() => window.degrauStore.getState().alunos.bruno)
  expect(depois.bairro).toBe('ribeira')
  expect(depois.vagasSalvas).toContain(vagaId)
})

test('trocar para aluno sem área leva direto à escolha de área (celular)', async ({ page }) => {
  await page.setViewportSize(CELULAR)
  await entrarComo(page, 'carla', '/trilha')
  await page.getByRole('button', { name: 'Trocar perfil' }).click()
  const dialogo = page.getByRole('dialog', { name: 'Trocar perfil' })
  await expect(dialogo).toBeVisible()
  await capturar(page, 'e3-trocar-perfil-celular', { fullPage: false })
  await dialogo.locator('[data-aluno="ana"]').click()
  await expect(page).toHaveURL(/\/area$/)
  expect(await sessaoSalva(page)).toBe('ana')
  await page.setViewportSize(DESKTOP)
})
