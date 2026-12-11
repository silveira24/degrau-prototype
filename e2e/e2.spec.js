// E2 Dados mockados: os três alunos aparecem com progresso e compatibilidades diferentes.
import { test, expect } from '@playwright/test'
import { CELULAR, capturar, coletarErros, entrarComo, resetarDados } from './helpers.js'

let erros

test.beforeEach(async ({ page }) => {
  erros = coletarErros(page)
  await resetarDados(page)
})

test.afterEach(async () => {
  expect(erros, 'sem erros no console do navegador').toEqual([])
})

// o StatCard é a <section> mais interna que contém o h3 do rótulo
const indicador = (page, rotulo) => page.locator('section').filter({ has: page.getByRole('heading', { name: rotulo, exact: true }) }).last()

test('Ana, sem área, é levada para a escolha de área', async ({ page }) => {
  await entrarComo(page, 'ana', '/')
  await expect(page).toHaveURL(/\/area$/)
  await expect(page.locator('[data-area-card]')).toHaveCount(3)
  const ana = await page.evaluate(() => window.degrauStore.getState().alunos.ana)
  expect(ana.areaId).toBeNull()
  expect(ana.bairro).toBe('alecrim')
  await capturar(page, 'e2-ana-area')
})

test('Bruno vê a trilha web pela metade e vagas com compatibilidades variadas', async ({ page }) => {
  await entrarComo(page, 'bruno', '/')
  await expect(page.getByRole('heading', { name: 'Olá, Bruno Henrique' })).toBeVisible()
  const progresso = indicador(page, 'Progresso da trilha')
  await expect(progresso).toContainText('55%')
  await expect(progresso).toContainText('2 de 5 etapas')
  await expect(progresso.getByRole('progressbar')).toHaveAttribute('aria-valuenow', '55')
  await expect(page.getByRole('heading', { name: 'Vagas de Desenvolvimento Web' })).toBeVisible()

  // E8: o Início mostra as 3 mais compatíveis; as 6 vagas da área, com os três níveis, estão no mapa
  await expect(page.locator('[data-vaga]')).toHaveCount(3)
  await capturar(page, 'e2-bruno-inicio')
  await page.goto('/vagas')
  const vagas = page.getByRole('list', { name: 'Lista de vagas' }).locator('[data-vaga]')
  await expect(vagas).toHaveCount(6)
  const niveis = await vagas.locator('[data-compatibilidade]').evaluateAll((els) => els.map((e) => e.dataset.compatibilidade))
  expect(new Set(niveis)).toEqual(new Set(['alta', 'parcial', 'baixa']))
})

test('Carla vê a trilha de dados quase concluída e vaga de alta compatibilidade', async ({ page }) => {
  await entrarComo(page, 'carla', '/')
  await expect(page.getByRole('heading', { name: 'Olá, Carla Menezes' })).toBeVisible()
  const progresso = indicador(page, 'Progresso da trilha')
  await expect(progresso).toContainText('91%')
  await expect(progresso).toContainText('4 de 5 etapas')
  await expect(page.getByRole('heading', { name: 'Vagas de Dados' })).toBeVisible()

  const primeira = page.locator('[data-vaga]').first()
  await expect(primeira.locator('[data-compatibilidade]')).toHaveAttribute('data-compatibilidade', 'alta')
  await expect(primeira).toContainText('Alta')
  await expect(page.locator('[data-vaga] [data-compatibilidade="alta"]')).toHaveCount(3)
  await capturar(page, 'e2-carla-inicio')
})

test('o progresso e as compatibilidades mudam de um aluno para outro', async ({ page }) => {
  const resumo = {}
  for (const id of ['bruno', 'carla']) {
    await entrarComo(page, id, '/')
    const progresso = await indicador(page, 'Progresso da trilha').getByRole('progressbar').getAttribute('aria-valuenow')
    // E8: as 3 vagas do Início podem ter o mesmo nível; compara também os ids e o texto do selo ("N de M")
    const ids = await page.locator('[data-vaga]').evaluateAll((els) => els.map((e) => e.dataset.vaga))
    const selos = await page.locator('[data-vaga] [data-compatibilidade]').evaluateAll((els) => els.map((e) => `${e.dataset.compatibilidade} ${e.textContent}`))
    resumo[id] = { progresso, ids, selos: selos.join(',') }
  }
  expect(resumo.bruno.progresso).not.toBe(resumo.carla.progresso)
  // áreas diferentes: nenhuma vaga em comum
  expect(resumo.bruno.ids.length).toBeGreaterThan(0)
  expect(resumo.bruno.ids.filter((v) => resumo.carla.ids.includes(v))).toEqual([])
  expect(resumo.bruno.selos).not.toBe(resumo.carla.selos)

  await page.setViewportSize(CELULAR)
  await capturar(page, 'e2-carla-celular')
})
