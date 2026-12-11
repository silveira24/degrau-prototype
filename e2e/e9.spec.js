// E9 Perfil (UC 07): dados do aluno, bairro e disciplinas cursadas.
// Pronto quando uma alteração no perfil aparece no resto do app: aqui, no Início (progresso da trilha,
// compatibilidade e distância das vagas), na store e no localStorage depois do reload.
// Os casos dependem do seed em src/data/alunos.js (Bruno: web, Lagoa Nova, IMD0024 reprovada em 2024.2 e
// refeita em 2026.2, IMD0029 aprovada em 2025.1; Ana: sem área, Alecrim, IMD1012 em andamento, IMD1001
// reprovada em 2026.1 e refeita em 2026.2). Se o seed mudar, ajuste os códigos e períodos abaixo.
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

const alunoNaStore = (page, id) => page.evaluate((i) => window.degrauStore.getState().alunos[i], id)
const alunoSalvo = (page, id) => page.evaluate((i) => JSON.parse(localStorage.getItem('degrau-store')).state.alunos[i], id)
const progressoInicio = async (page) =>
  Number(await page.getByRole('progressbar', { name: 'Carga horária cumprida' }).getAttribute('aria-valuenow'))

test('mostra dados do aluno, bairro e histórico com situação e período', async ({ page }) => {
  await entrarComo(page, 'bruno', '/perfil')
  await expect(page.getByRole('heading', { level: 1, name: 'Perfil' })).toBeVisible()
  const dados = page.getByRole('region', { name: 'Dados do aluno' })
  await expect(dados).toContainText('Bruno Henrique Carvalho')
  await expect(dados).toContainText('BTI')
  await expect(dados).toContainText('6º período')
  await expect(dados).toContainText('Desenvolvimento Web')
  await expect(dados.getByLabel('Bairro', { exact: true })).toHaveValue('lagoa-nova')
  await expect(dados.getByRole('progressbar', { name: 'Progresso da trilha' })).toBeVisible()

  const tabela = page.getByTestId('historico')
  const bruno = await alunoNaStore(page, 'bruno')
  await expect(tabela.locator('tbody tr')).toHaveCount(bruno.historico.length)
  // reprovada e refeita: duas linhas, cada uma com seu período e sua situação
  await expect(tabela.locator('tr[data-codigo="IMD0024"][data-periodo="2024.2"] select')).toHaveValue('reprovado')
  await expect(tabela.locator('tr[data-codigo="IMD0024"][data-periodo="2026.2"] select')).toHaveValue('andamento')
  await expect(tabela.locator('tr[data-codigo="IMD0029"]')).toContainText('Estrutura de Dados Básicas I')
  await expect(tabela.locator('tr[data-codigo="IMD0029"]')).toContainText('2025.1')
  await expect(page.getByTestId('resumo-historico')).toContainText('2 em andamento')
  // sem busca, sugere as disciplinas da trilha que faltam
  await expect(page.getByTestId('contagem-busca')).toHaveText('Sugestões da trilha de Desenvolvimento Web')
  await expect(page.locator('[data-resultado="IMD0423"]')).toBeVisible()

  await capturar(page, 'e9-perfil', { viewport: DESKTOP })
  await axe(page)
  await capturar(page, 'e9-perfil-celular', { viewport: CELULAR })
  await axe(page)
  await page.setViewportSize(DESKTOP)
})

test('marcar disciplina aprovada muda o progresso da trilha e a compatibilidade das vagas no Início', async ({ page }) => {
  await entrarComo(page, 'bruno', '/')
  // vaga de web mostrada no Início (E8: até 3) com um requisito que Bruno ainda não cumpre,
  // cumprível por uma disciplina da trilha
  await expect(page.locator('[data-vaga]').first()).toBeVisible()
  const noInicio = await page.locator('[data-vaga]').evaluateAll((els) => els.map((e) => e.dataset.vaga))
  const alvo = await page.evaluate((ids) => {
    const s = window.degrauStore.getState()
    const aprovadas = new Set(s.alunos.bruno.historico.filter((h) => h.situacao === 'aprovado').map((h) => h.codigo))
    const trilha = new Set(s.catalogo.areas.web.etapas.flatMap((e) => e.disciplinas))
    for (const vaga of s.catalogo.vagas.filter((v) => v.areaId === 'web' && ids.includes(v.id))) {
      for (const r of vaga.requisitos) {
        if (r.disciplinas.some((c) => aprovadas.has(c))) continue
        const codigo = r.disciplinas.find((c) => trilha.has(c))
        if (codigo) return { vagaId: vaga.id, codigo }
      }
    }
    return null
  }, noInicio)
  expect(alvo, 'existe vaga com requisito em aberto').not.toBeNull()
  const progressoAntes = await progressoInicio(page)
  const cartao = page.locator(`[data-vaga="${alvo.vagaId}"] [data-compatibilidade]`)
  const compatAntes = await cartao.innerText()
  const [atendAntes] = compatAntes.match(/(\d+) de/).slice(1).map(Number)

  // pelo menu lateral até o Perfil, busca e marca
  await page.getByRole('link', { name: 'Perfil' }).first().click()
  await expect(page).toHaveURL(/\/perfil$/)
  const busca = page.getByLabel('Marcar disciplina', { exact: true })
  await busca.fill(alvo.codigo.toLowerCase())
  const resultado = page.locator(`[data-resultado="${alvo.codigo}"]`)
  await expect(resultado).toBeVisible()
  await resultado.getByRole('button', { name: /como aprovada/ }).click()
  await expect(resultado.getByRole('button', { name: /como aprovada/ })).toHaveAttribute('aria-pressed', 'true')
  await expect(page.getByTestId('aviso-perfil')).toContainText(`${alvo.codigo} marcada como aprovada em 2026.2`)
  await expect(page.locator(`tr[data-codigo="${alvo.codigo}"][data-periodo="2026.2"] select`)).toHaveValue('aprovado')
  // o progresso no próprio perfil também muda
  await expect(page.getByRole('progressbar', { name: 'Progresso da trilha' })).not.toHaveAttribute('aria-valuenow', String(progressoAntes))

  await page.getByRole('link', { name: 'Início' }).first().click()
  await expect(page).toHaveURL(/\/$/)
  expect(await progressoInicio(page)).toBeGreaterThan(progressoAntes)
  await expect(cartao).toContainText(`${atendAntes + 1} de`)

  // persistência
  await page.reload()
  await esperarStore(page)
  expect(await progressoInicio(page)).toBeGreaterThan(progressoAntes)
  expect((await alunoSalvo(page, 'bruno')).historico).toContainEqual({ codigo: alvo.codigo, periodo: '2026.2', situacao: 'aprovado' })
})

test('pré-requisito faltando mostra aviso, mas permite marcar; situação muda na tabela e remover pede confirmação', async ({ page }) => {
  await entrarComo(page, 'ana', '/perfil')
  // Ana (sem área) vê sugestões de todas as trilhas
  await expect(page.getByTestId('contagem-busca')).toHaveText('Sugestões das trilhas')

  // Estrutura de Dados Básicas I depende de Introdução às Técnicas de Programação, que Ana ainda cursa
  await page.getByLabel('Marcar disciplina', { exact: true }).fill('estrutura de dados basicas')
  const resultado = page.locator('[data-resultado="IMD0029"]')
  await expect(resultado.getByTestId('aviso-prerequisito')).toContainText('Falta cursar')
  await resultado.getByRole('button', { name: /como em andamento/ }).click()
  const aviso = page.getByTestId('aviso-perfil').locator('p')
  await expect(aviso).toHaveAttribute('data-tipo', 'aviso')
  await expect(aviso).toContainText('pré-requisito não cumprido')
  const linha = page.locator('tr[data-codigo="IMD0029"]')
  await expect(linha.locator('select')).toHaveValue('andamento')
  await expect(linha).toContainText('Pré-requisito não cumprido')
  await capturar(page, 'e9-aviso-prerequisito', { viewport: DESKTOP })

  // muda a situação pelo Select da linha
  await linha.getByLabel(/Situação de IMD0029/).selectOption('aprovado')
  await expect(linha.locator('select')).toHaveValue('aprovado')
  expect((await alunoNaStore(page, 'ana')).historico).toContainEqual({ codigo: 'IMD0029', periodo: '2026.2', situacao: 'aprovado' })

  // remover pelo teclado, com confirmação; cancelar não remove
  const remover = linha.getByRole('button', { name: /Remover IMD0029/ })
  await remover.focus()
  await page.keyboard.press('Enter')
  const dialogo = page.getByRole('dialog', { name: 'Remover disciplina do histórico?' })
  await expect(dialogo).toBeVisible()
  await capturar(page, 'e9-remover', { viewport: DESKTOP, fullPage: false })
  await axe(page)
  await dialogo.getByRole('button', { name: 'Cancelar' }).click()
  await expect(linha).toHaveCount(1)
  // cancelar devolve o foco à lixeira; Esc também
  await expect(remover).toBeFocused()
  await page.keyboard.press('Enter')
  await expect(dialogo).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(dialogo).toBeHidden()
  await expect(remover).toBeFocused()
  await remover.click()
  await dialogo.getByRole('button', { name: 'Remover' }).click()
  await expect(dialogo).toBeHidden()
  await expect(linha).toHaveCount(0)
  await expect(page.getByRole('heading', { name: 'Disciplinas cursadas' })).toBeFocused()

  // reprovação de 2026.1 e matrícula de 2026.2 em IMD1001 são entradas separadas
  await page.locator('tr[data-codigo="IMD1001"][data-periodo="2026.1"]').getByRole('button', { name: /Remover/ }).click()
  await dialogo.getByRole('button', { name: 'Remover' }).click()
  await page.reload()
  await esperarStore(page)
  const ana = await alunoSalvo(page, 'ana')
  expect(ana.historico.some((h) => h.codigo === 'IMD0029')).toBe(false)
  expect(ana.historico.filter((h) => h.codigo === 'IMD1001')).toEqual([{ codigo: 'IMD1001', periodo: '2026.2', situacao: 'andamento' }])
})

test('mudar o bairro move a posição do aluno: distâncias das vagas mudam e o valor persiste', async ({ page }) => {
  await entrarComo(page, 'bruno', '/')
  const primeira = page.locator('[data-vaga]').first()
  const vagaId = await primeira.getAttribute('data-vaga')
  const cartao = page.locator(`[data-vaga="${vagaId}"]`)
  const textoAntes = await cartao.innerText()

  await page.goto('/perfil')
  const seletor = page.getByLabel('Bairro', { exact: true })
  await seletor.focus()
  await seletor.selectOption('ponta-negra')
  await expect(page.getByRole('status').filter({ hasText: 'Bairro alterado para Ponta Negra' })).toBeVisible()
  expect((await alunoNaStore(page, 'bruno')).bairro).toBe('ponta-negra')
  await expect(page.getByRole('heading', { level: 1 }).locator('..')).toContainText('Ponta Negra')
  await capturar(page, 'e9-bairro-celular', { viewport: CELULAR })
  await page.setViewportSize(DESKTOP)

  await page.goto('/')
  await expect(cartao).not.toHaveText(textoAntes)

  await page.reload()
  await esperarStore(page)
  expect((await alunoSalvo(page, 'bruno')).bairro).toBe('ponta-negra')
  await page.goto('/perfil')
  await expect(page.getByLabel('Bairro', { exact: true })).toHaveValue('ponta-negra')
  // o seletor de perfil mostra o bairro novo
  await page.getByRole('button', { name: 'Trocar perfil' }).click()
  await expect(page.getByRole('dialog').locator('[data-aluno="bruno"]')).toContainText('Ponta Negra')
})

test('disciplina já aprovada não ganha nova aprovação nem "em andamento"; andamento só no período atual', async ({ page }) => {
  await entrarComo(page, 'bruno', '/perfil')
  // seed: Bruno aprovado em IMD0029 em 2025.1
  await page.getByLabel('Marcar disciplina', { exact: true }).fill('IMD0029')
  const resultado = page.locator('[data-resultado="IMD0029"]')
  await expect(resultado.getByTestId('ja-aprovada')).toHaveText('Já aprovada em 2025.1')
  await expect(resultado.getByRole('button', { name: /como aprovada/ })).toBeDisabled()
  await expect(resultado.getByRole('button', { name: /como em andamento/ })).toBeDisabled()

  // a store também recusa
  const { ok, entradas } = await page.evaluate(() => {
    const s = window.degrauStore.getState()
    const ok = [s.definirDisciplina('bruno', 'IMD0029', 'andamento'), s.definirDisciplina('bruno', 'IMD0029', 'aprovado')]
    return { ok, entradas: window.degrauStore.getState().alunos.bruno.historico.filter((h) => h.codigo === 'IMD0029') }
  })
  expect(ok).toEqual([false, false])
  expect(entradas).toEqual([{ codigo: 'IMD0029', periodo: '2025.1', situacao: 'aprovado' }])

  // na tabela, linha de período antigo não oferece "Em andamento"
  const select = page.locator('tr[data-codigo="IMD0029"] select')
  await expect(select.locator('option[value="andamento"]')).toBeDisabled()
  await expect(select.locator('option[value="reprovado"]')).toBeEnabled()
  // a linha do período atual oferece (IMD0024 em 2026.2, em andamento no seed)
  await expect(page.locator('tr[data-codigo="IMD0024"][data-periodo="2026.2"] option[value="andamento"]')).toBeEnabled()
})

test('trocar de perfil estando no Perfil zera busca, avisos e confirmação do aluno anterior', async ({ page }) => {
  await entrarComo(page, 'bruno', '/perfil')
  await page.getByLabel('Bairro', { exact: true }).selectOption('tirol')
  await expect(page.getByText('Bairro alterado para Tirol')).toBeVisible()
  const busca = page.getByLabel('Marcar disciplina', { exact: true })
  await busca.fill('IMD0423')
  await page.locator('[data-resultado="IMD0423"]').getByRole('button', { name: /como aprovada/ }).click()
  await expect(page.getByTestId('aviso-perfil')).toContainText('IMD0423 marcada como aprovada')

  await page.getByRole('button', { name: 'Trocar perfil' }).click()
  await page.getByRole('dialog', { name: 'Trocar perfil' }).locator('[data-aluno="carla"]').click()
  await expect(page).toHaveURL(/\/perfil$/)
  await expect(page.getByRole('region', { name: 'Dados do aluno' })).toContainText('Carla Menezes Duarte')
  await expect(page.getByLabel('Bairro', { exact: true })).toHaveValue('ponta-negra')
  await expect(page.getByLabel('Marcar disciplina', { exact: true })).toHaveValue('')
  await expect(page.getByTestId('aviso-perfil')).toBeEmpty()
  await expect(page.getByText('Bairro alterado para')).toHaveCount(0)
  await expect(page.getByTestId('contagem-busca')).toHaveText('Sugestões da trilha de Dados')
})
