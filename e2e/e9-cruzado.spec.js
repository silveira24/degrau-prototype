// Verificação cruzada do E9 (feita no E7): uma alteração no perfil (disciplina aprovada e troca de bairro)
// aparece na trilha (situação e progresso), no mapa de vagas (pin do aluno e distâncias da lista) e no
// detalhe da vaga (compatibilidade e distância). Seed: Bruno (web, Lagoa Nova), IMD0412 ainda não cursada.
import { test, expect } from '@playwright/test'
import { DESKTOP, coletarErros, entrarComo, esperarStore, resetarDados } from './helpers.js'

const TILE_VAZIO = Buffer.from(
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAIAAACQd1PeAAAADElEQVR4nGN4//49AAWeAs7uCxfEAAAAAElFTkSuQmCC',
  'base64',
)

let erros

test.beforeEach(async ({ page }) => {
  erros = coletarErros(page)
  await page.setViewportSize(DESKTOP)
  await page.route(/tile\.openstreetmap\.org/, (rota) => rota.fulfill({ status: 200, contentType: 'image/png', body: TILE_VAZIO }))
  await resetarDados(page)
})

test.afterEach(async () => {
  expect(erros, 'sem erros no console do navegador').toEqual([])
})

const no = (page, codigo) => page.locator(`[data-vista-grafo] [data-disciplina="${codigo}"]`)
const progresso = (page) => page.locator('[data-resumo-trilha]').locator('.text-display')
const cartao = (page, id) => page.getByRole('list', { name: 'Lista de vagas' }).locator(`[data-vaga="${id}"]`)
const km = async (locator) => (await locator.innerText()).match(/\d+,\d km/)[0]

test('perfil → trilha, mapa e detalhe da vaga', async ({ page }) => {
  // antes
  await entrarComo(page, 'bruno', '/trilha')
  await expect(no(page, 'IMD0412')).not.toHaveAttribute('data-situacao', 'aprovada')
  const progressoAntes = await progresso(page).innerText()

  await page.goto('/vagas')
  await expect(page.getByRole('img', { name: 'Sua posição: Lagoa Nova' })).toBeVisible()
  const kmListaAntes = await km(cartao(page, 'v03'))
  const compatListaAntes = await cartao(page, 'v03').locator('[data-compatibilidade]').innerText()

  await page.goto('/vagas/v03')
  const kmDetalheAntes = await km(page.getByTestId('distancia'))
  expect(kmDetalheAntes).toBe(kmListaAntes)
  await expect(page.getByTestId('atende')).toHaveText('Você atende 3 de 5 requisitos')

  // alteração no perfil, pela UI do E9
  await page.goto('/perfil')
  await page.getByLabel('Marcar disciplina', { exact: true }).fill('IMD0412')
  await page.locator('[data-resultado="IMD0412"]').getByRole('button', { name: /como aprovada/ }).click()
  await expect(page.getByTestId('aviso-perfil')).toContainText('IMD0412 marcada como aprovada')
  await page.getByLabel('Bairro', { exact: true }).selectOption('ponta-negra')
  await expect(page.getByText('Bairro alterado para Ponta Negra')).toBeVisible()

  // trilha: situação e progresso
  await page.getByRole('link', { name: 'Trilha' }).first().click()
  await expect(no(page, 'IMD0412')).toHaveAttribute('data-situacao', 'aprovada')
  await expect(progresso(page)).not.toHaveText(progressoAntes)

  // mapa: pin do aluno e distâncias da lista
  await page.getByRole('link', { name: 'Vagas' }).first().click()
  await expect(page.getByRole('img', { name: 'Sua posição: Ponta Negra' })).toBeAttached()
  const kmListaDepois = await km(cartao(page, 'v03'))
  expect(kmListaDepois).not.toBe(kmListaAntes)
  await expect(cartao(page, 'v03').locator('[data-compatibilidade]')).not.toHaveText(compatListaAntes)

  // detalhe: compatibilidade e distância
  await page.goto('/vagas/v03')
  await esperarStore(page)
  await expect(page.getByTestId('atende')).toHaveText('Você atende 4 de 5 requisitos')
  await expect(page.getByTestId('compatibilidade')).toHaveAttribute('data-nivel', 'alta')
  await expect(page.getByTestId('distancia')).toContainText(kmListaDepois)
  await expect(page.getByTestId('distancia').locator('..')).toContainText('a partir de Ponta Negra')
})
