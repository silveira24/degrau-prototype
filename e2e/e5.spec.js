// E5 Trilha de conhecimento: etapa atual, próximo passo e o que falta para uma disciplina bloqueada.
import { test, expect } from '@playwright/test'
import AxeBuilder from '@axe-core/playwright'
import { CELULAR, DESKTOP, capturar, coletarErros, entrarComo, resetarDados } from './helpers.js'

let erros

test.beforeEach(async ({ page }) => {
  erros = coletarErros(page)
  await resetarDados(page)
})

test.afterEach(async () => {
  expect(erros, 'sem erros no console do navegador').toEqual([])
})

const resumo = (page) => page.locator('[data-resumo-trilha]')
const grafo = (page) => page.locator('[data-vista-grafo]')
const no = (page, codigo) => grafo(page).locator(`[data-disciplina="${codigo}"]`)
const detalhe = (page) => page.getByRole('dialog')

async function semViolacoes(page, seletor) {
  const axe = await new AxeBuilder({ page }).include(seletor).analyze()
  expect(axe.violations.map((v) => `${v.id}: ${v.help} (${v.nodes.map((n) => n.target).join(', ')})`)).toEqual([])
}

test('Bruno vê a etapa atual, o próximo passo e o que falta para uma disciplina bloqueada', async ({ page }) => {
  await page.setViewportSize(DESKTOP)
  await entrarComo(page, 'bruno', '/trilha')

  await expect(page.getByRole('heading', { name: 'Desenvolvimento Web', level: 1 })).toBeVisible()
  await expect(page.getByRole('button', { name: 'Grafo' })).toHaveAttribute('aria-pressed', 'true')

  // resumo: progresso, etapa atual e próximo passo
  await expect(resumo(page)).toContainText('55%')
  await expect(resumo(page)).toContainText('2 de 5 etapas concluídas')
  await expect(resumo(page).locator('[data-etapa-atual]')).toHaveAttribute('data-etapa-atual', 'web-3')
  await expect(resumo(page).locator('[data-etapa-atual]')).toContainText('3 · Front-end e projeto')
  await expect(resumo(page).locator('[data-proximo]')).toHaveCount(1)
  await expect(resumo(page).locator('[data-proximo="IMD0423"]')).toContainText('Design de Software I')

  // grafo: 5 etapas, estados e situações
  await expect(grafo(page).locator('[data-etapa]')).toHaveCount(5)
  await expect(grafo(page).locator('[data-etapa="web-1"]')).toHaveAttribute('data-estado', 'concluida')
  await expect(grafo(page).locator('[data-etapa="web-3"]')).toHaveAttribute('data-estado', 'atual')
  await expect(grafo(page).locator('[data-etapa="web-3"]')).toContainText('Etapa atual')
  await expect(grafo(page).locator('[data-etapa="web-5"]')).toHaveAttribute('data-estado', 'futura')
  await expect(no(page, 'IMD0423')).toHaveAttribute('data-situacao', 'recomendada')
  await expect(no(page, 'IMD0423')).toContainText('Recomendada')
  await expect(no(page, 'IMD0409')).toHaveAttribute('data-situacao', 'andamento')
  await expect(no(page, 'IMD0404')).toContainText('Desenvolvimento de Sistemas Web I')
  await expect(no(page, 'IMD0404')).toContainText('60h')
  await expect(no(page, 'IMD0412')).toHaveAttribute('data-situacao', 'bloqueada')
  await expect(grafo(page).locator('[data-recurso]').first()).toHaveAttribute('href', /^https:\/\//)
  await semViolacoes(page, 'main')
  await capturar(page, 'e5-bruno-grafo')

  // disciplina bloqueada: o painel diz exatamente o que falta
  await no(page, 'IMD0412').click()
  await expect(page).toHaveURL(/disciplina=IMD0412/)
  const painel = detalhe(page)
  await expect(painel.getByRole('heading', { name: 'Introdução ao Teste de Software' })).toBeVisible()
  const falta = painel.locator('[data-o-que-falta]')
  await expect(falta).toContainText('Falta cursar IMD0423')
  await expect(falta.getByRole('button', { name: /IMD0423/ })).toBeVisible()
  // pré-requisitos com o que já cumpriu
  await expect(painel.locator('[data-requisito="IMD0040"]').first()).toHaveAttribute('data-cumprido', 'true')
  await expect(painel.locator('[data-requisito="IMD0423"]').first()).toHaveAttribute('data-cumprido', 'false')
  await expect(painel.getByText('Uma destas:').first()).toBeVisible()
  await expect(painel.locator('[data-nivel-sugerido]')).not.toBeEmpty()
  // no grafo, a selecionada destaca o pré-requisito e apaga o resto
  await expect(no(page, 'IMD0412')).toHaveAttribute('data-destaque', 'selecionada')
  await expect(no(page, 'IMD0423')).toHaveAttribute('data-destaque', 'relacionada')
  await expect(no(page, 'IMD1004')).toHaveAttribute('data-destaque', 'apagada')
  await semViolacoes(page, '[role="dialog"]')
  await capturar(page, 'e5-bruno-detalhe-bloqueada', { fullPage: false })

  // "Ver IMD0423" troca o painel para a disciplina que falta, com as vagas que a pedem
  await falta.getByRole('button', { name: /IMD0423/ }).click()
  await expect(page).toHaveURL(/disciplina=IMD0423/)
  await expect(painel.getByRole('heading', { name: 'Design de Software I' })).toBeVisible()
  await expect(painel).toContainText('Próximo passo sugerido')

  // vagas que pedem a disciplina levam ao detalhe da vaga
  await painel.getByRole('button', { name: 'Fechar detalhe' }).click()
  await expect(painel).toBeHidden()
  await expect(page).not.toHaveURL(/disciplina=/)
  await no(page, 'IMD0401').click()
  const vagas = detalhe(page).locator('[data-vagas-disciplina] a')
  await expect(vagas.first()).toBeVisible()
  expect(await vagas.count()).toBeGreaterThan(0)
  const href = await vagas.first().getAttribute('href')
  expect(href).toMatch(/^\/vagas\/[^/]+$/)
  await vagas.first().click()
  await expect(page).toHaveURL(new RegExp(`${href}$`))
})

test('Carla vê a trilha de dados quase concluída e a disciplina cursada por equivalência', async ({ page }) => {
  await page.setViewportSize(DESKTOP)
  await entrarComo(page, 'carla', '/trilha')

  await expect(resumo(page).locator('[data-etapa-atual]')).toHaveAttribute('data-etapa-atual', 'dados-5')
  await expect(resumo(page).locator('[data-proximo="IMD1112"]')).toBeVisible()
  await expect(resumo(page)).toContainText('4 de 5 etapas concluídas')
  await expect(no(page, 'IMD1113')).toHaveAttribute('data-situacao', 'aprovada')
  await expect(no(page, 'IMD1113')).toContainText('Por equivalência (IMD0033)')

  // lista: o mesmo selo de equivalência
  await page.getByRole('button', { name: 'Lista' }).click()
  await expect(page.getByRole('button', { name: 'Lista' })).toHaveAttribute('aria-pressed', 'true')
  await expect(grafo(page)).toHaveCount(0)
  const cartao = page.locator('[data-vista-lista] [data-codigo="IMD1113"]')
  await expect(cartao).toContainText('Aprovada por equivalência (IMD0033)')
  await semViolacoes(page, 'main')
  await capturar(page, 'e5-carla-lista')

  await cartao.click()
  const painel = detalhe(page)
  await expect(painel.locator('[data-por-equivalencia]')).toContainText('Cursada por equivalência')
  await expect(painel.locator('[data-por-equivalencia]')).toContainText('IMD0033')
  await expect(painel.locator('[data-requisito="IMD0033"]').first()).toHaveAttribute('data-cumprido', 'true')
  await semViolacoes(page, '[role="dialog"]')
  await capturar(page, 'e5-carla-equivalencia', { fullPage: false })
})

test('alterna grafo e lista e navega só pelo teclado', async ({ page }) => {
  await page.setViewportSize(DESKTOP)
  await entrarComo(page, 'bruno', '/trilha')

  // grafo: cada disciplina é um botão focável; setas andam entre disciplinas e etapas
  await no(page, 'IMD1004').focus()
  await page.keyboard.press('ArrowDown')
  await expect(no(page, 'IMD1012')).toBeFocused()
  await page.keyboard.press('ArrowRight')
  await expect(no(page, 'IMD0029')).toBeFocused()
  for (let i = 0; i < 3; i++) await page.keyboard.press('ArrowRight')
  await expect(no(page, 'IMD0412')).toBeFocused()
  await expect(no(page, 'IMD0412')).toBeInViewport()
  await page.keyboard.press('Enter')
  await expect(detalhe(page).locator('[data-o-que-falta]')).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(detalhe(page)).toBeHidden()
  await expect(no(page, 'IMD0412')).toBeFocused()

  // Tab sai do alternador e entra nas disciplinas
  await page.getByRole('button', { name: 'Lista' }).focus()
  await page.keyboard.press('Enter')
  await expect(page.getByRole('button', { name: 'Lista' })).toHaveAttribute('aria-pressed', 'true')
  const lista = page.locator('[data-vista-lista]')
  await lista.locator('[data-codigo="IMD1004"]').focus()
  await page.keyboard.press('ArrowDown')
  await expect(lista.locator('[data-codigo="IMD1012"]')).toBeFocused()
  await page.keyboard.press('ArrowRight')
  await expect(lista.locator('[data-codigo="IMD0029"]')).toBeFocused()
  await page.keyboard.press('Tab')
  await expect(lista.locator('[data-codigo="IMD0030"]')).toBeFocused()
  await page.keyboard.press('Space')
  await expect(detalhe(page).getByRole('heading', { name: 'Linguagem de Programação I' })).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(lista.locator('[data-codigo="IMD0030"]')).toBeFocused()

  await page.getByRole('button', { name: 'Grafo' }).click()
  await expect(grafo(page)).toBeVisible()
})

test('?etapa= e ?disciplina= destacam a etapa e abrem a disciplina (link do detalhe da vaga)', async ({ page }) => {
  await page.setViewportSize(DESKTOP)
  await entrarComo(page, 'bruno', '/trilha?etapa=web-5&disciplina=IMD0412')
  await expect(grafo(page).locator('[data-etapa="web-5"]')).toHaveAttribute('data-destacada', 'true')
  await expect(grafo(page).locator('[data-etapa="web-3"]')).toHaveAttribute('data-destacada', 'false')
  await expect(detalhe(page).locator('[data-o-que-falta]')).toContainText('Falta cursar IMD0423')
  await page.keyboard.press('Escape')
  await expect(page).toHaveURL(/\/trilha\?etapa=web-5$/)
  await expect(grafo(page).locator('[data-etapa="web-5"]')).toBeInViewport()

  // "Ver etapa" do resumo usa o mesmo parâmetro
  await resumo(page).getByRole('button', { name: /Ver etapa 3/ }).click()
  await expect(page).toHaveURL(/etapa=web-3/)
  await expect(grafo(page).locator('[data-etapa="web-3"]')).toHaveAttribute('data-destacada', 'true')

  // valores inválidos são ignorados
  await page.goto('/trilha?etapa=nao-existe&disciplina=XYZ9999')
  await expect(grafo(page).locator('[data-destacada="true"]')).toHaveCount(0)
  await expect(detalhe(page)).toHaveCount(0)
})

test('no celular a trilha abre como lista e ?etapa= leva até a etapa', async ({ page }) => {
  await page.setViewportSize(CELULAR)
  await entrarComo(page, 'bruno', '/trilha')
  await expect(page.locator('[data-vista-lista]')).toBeVisible()
  await expect(page.getByRole('button', { name: 'Lista' })).toHaveAttribute('aria-pressed', 'true')
  await expect(page.locator('[data-vista-lista] [data-etapa="web-3"]')).toHaveAttribute('data-estado', 'atual')
  await semViolacoes(page, 'main')
  await capturar(page, 'e5-bruno-celular')

  await page.goto('/trilha?etapa=web-4')
  const etapa = page.locator('[data-vista-lista] [data-etapa="web-4"]')
  await expect(etapa).toHaveAttribute('data-destacada', 'true')
  await expect(etapa).toBeFocused()
  await expect(etapa).toBeInViewport()

  await etapa.locator('[data-codigo="IMD0403"]').click()
  await expect(detalhe(page).getByRole('heading', { name: 'Programação com Banco de Dados' })).toBeVisible()
  await capturar(page, 'e5-detalhe-celular', { fullPage: false })
  await page.setViewportSize(DESKTOP)
})

test('próximo passo que depende de disciplina em andamento diz o que concluir antes', async ({ page }) => {
  await page.setViewportSize(DESKTOP)
  await entrarComo(page, 'ana', '/area')
  await page.evaluate(() => window.degrauStore.getState().definirArea('ana', 'web'))
  await page.goto('/trilha')
  // IMD1012 está em andamento e é pré-requisito de IMD0030, sugerida para o próximo semestre
  await expect(resumo(page).locator('[data-proximo="IMD0030"]')).toBeVisible()
  await resumo(page).locator('[data-proximo="IMD0030"]').click()
  await expect(detalhe(page)).toContainText('Próximo passo sugerido para o próximo semestre, depois de concluir IMD1012 (em andamento).')
  await expect(detalhe(page).locator('[data-requisito="IMD1012"]').first()).toHaveAttribute('data-em-andamento', 'true')
})

test('Voltar fecha o painel; "Ver etapa" rola de novo; ?disciplina= sem etapa rola até ela', async ({ page }) => {
  await page.setViewportSize(DESKTOP)
  await entrarComo(page, 'bruno', '/trilha')
  await no(page, 'IMD0412').click()
  await expect(detalhe(page)).toBeVisible()
  await page.goBack()
  await expect(detalhe(page)).toHaveCount(0)
  await expect(page).toHaveURL(/\/trilha$/)

  // "Ver etapa 3" duas vezes: a segunda volta a rolar até a trilha
  const ver = resumo(page).getByRole('button', { name: /Ver etapa 3/ })
  await ver.click()
  await expect(grafo(page)).toBeInViewport()
  await page.evaluate(() => window.scrollTo(0, 0))
  await expect(grafo(page).locator('[data-etapa="web-3"]')).not.toBeInViewport({ ratio: 1 })
  await ver.click()
  await expect(grafo(page).locator('[data-etapa="web-3"]')).toBeInViewport()

  // lista no celular, ?disciplina= sem ?etapa=: o cartão da disciplina fica visível atrás do painel
  await page.setViewportSize(CELULAR)
  await page.goto('/trilha?disciplina=IMD0425')
  await expect(detalhe(page).getByRole('heading', { name: 'Infraestrutura Web' })).toBeVisible()
  await expect(page.locator('[data-vista-lista] [data-codigo="IMD0425"]')).toBeInViewport()
  await page.setViewportSize(DESKTOP)
})

test('trocar de aluno limpa ?etapa= e ?disciplina=', async ({ page }) => {
  await page.setViewportSize(DESKTOP)
  await entrarComo(page, 'bruno', '/trilha?etapa=web-5&disciplina=IMD0412')
  await expect(detalhe(page)).toBeVisible()
  await page.evaluate(() => window.degrauStore.getState().entrar('carla'))
  await expect(page).toHaveURL(/\/trilha$/)
  await expect(detalhe(page)).toHaveCount(0)
  await expect(resumo(page).locator('[data-etapa-atual]')).toHaveAttribute('data-etapa-atual', 'dados-5')
  await expect(grafo(page).locator('[data-destacada="true"]')).toHaveCount(0)
})
