// E4 Escolha de área: escolher ou trocar a área muda a trilha, as vagas e o Início.
import { test, expect } from '@playwright/test'
import AxeBuilder from '@axe-core/playwright'
import { cumpreCodigo } from '../src/lib/requisitos.js'
import { CELULAR, DESKTOP, capturar, coletarErros, entrarComo, esperarStore, resetarDados } from './helpers.js'

let erros

test.beforeEach(async ({ page }) => {
  erros = coletarErros(page)
  await resetarDados(page)
})

test.afterEach(async () => {
  expect(erros, 'sem erros no console do navegador').toEqual([])
})

const cartao = (page, areaId) => page.locator(`[data-area-card="${areaId}"]`)
const indicador = (page, rotulo) =>
  page.locator('section').filter({ has: page.getByRole('heading', { name: rotulo, exact: true }) }).last()
/**
 * Números esperados de cada cartão, calculados a partir da store (não do seed fixo):
 * disciplinas únicas da trilha, cursadas (aprovada ou equivalente, pela lib) e vagas da área.
 */
async function esperadosDosCartoes(page, alunoId) {
  const { areas, vagas, componentes, historico } = await page.evaluate((id) => {
    const s = window.degrauStore.getState()
    return { ...s.catalogo, historico: s.alunos[id].historico }
  }, alunoId)
  const aprovadas = new Set(historico.filter((h) => h.situacao === 'aprovado').map((h) => h.codigo))
  return Object.fromEntries(
    Object.values(areas).map((area) => {
      const codigos = [...new Set(area.etapas.flatMap((e) => e.disciplinas))]
      return [area.id, {
        total: codigos.length,
        cursadas: codigos.filter((c) => cumpreCodigo(c, aprovadas, componentes)).length,
        vagas: vagas.filter((v) => v.areaId === area.id).length,
      }]
    }),
  )
}

/** Ids das vagas mostradas no Início e a área de cada uma (pela store). */
const vagasDoInicio = async (page) => {
  const ids = await page.locator('[data-vaga]').evaluateAll((els) => els.map((e) => e.dataset.vaga))
  const areas = await page.evaluate((lista) => lista.map((id) => window.degrauStore.getState().catalogo.vagas.find((v) => v.id === id).areaId), ids)
  return { ids, areas }
}

const areaNaStore = (page, alunoId) => page.evaluate((id) => window.degrauStore.getState().alunos[id].areaId, alunoId)

test('Ana vê os três cartões com disciplinas, cursadas e vagas, e as disciplinas por etapa', async ({ page }) => {
  await entrarComo(page, 'ana', '/area')
  await expect(page.getByRole('heading', { name: 'Escolha sua área', level: 1 })).toBeVisible()
  await expect(page.locator('[data-area-card]')).toHaveCount(3)

  const esperados = await esperadosDosCartoes(page, 'ana')
  for (const [id, e] of Object.entries(esperados)) {
    await expect(cartao(page, id)).toContainText(`${e.total} disciplinas do BTI · você já cursou ${e.cursadas}`)
    await expect(cartao(page, id)).toContainText(`${e.vagas} ${e.vagas === 1 ? 'vaga aberta' : 'vagas abertas'} em Natal`)
  }
  // disciplinas só em andamento não contam como cursadas
  const andamento = await page.evaluate(() =>
    window.degrauStore.getState().alunos.ana.historico.filter((h) => h.situacao === 'andamento').map((h) => h.codigo),
  )
  expect(andamento.length).toBeGreaterThan(0)
  for (const id of ['web', 'dados', 'seguranca']) {
    await expect(cartao(page, id).getByRole('button', { name: 'Selecionar' })).toBeEnabled()
  }

  // "Ver disciplinas" abre a lista por etapa, com a situação de cada disciplina para a Ana
  const ver = cartao(page, 'dados').getByRole('button', { name: 'Ver disciplinas' })
  await ver.click()
  await expect(cartao(page, 'dados').getByRole('button', { name: 'Ocultar disciplinas' })).toHaveAttribute('aria-expanded', 'true')
  const painel = page.locator('[data-disciplinas-area="dados"]')
  await expect(painel.getByRole('heading', { name: 'Disciplinas de Dados' })).toBeVisible()
  const totalEtapas = await page.evaluate(() => window.degrauStore.getState().catalogo.areas.dados.etapas.length)
  await expect(painel.locator('[data-etapa]')).toHaveCount(totalEtapas)
  await expect(painel.locator('[data-etapa="dados-1"]')).toContainText('1 · Fundamentos')
  await expect(painel.locator('[data-codigo="IMD1004"] [data-situacao]')).toHaveAttribute('data-situacao', 'aprovada')
  await expect(painel.locator('[data-codigo="IMD1012"] [data-situacao]')).toHaveAttribute('data-situacao', 'andamento')
  await expect(painel.locator('[data-codigo="IMD3002"] [data-situacao]')).toHaveAttribute('data-situacao', 'bloqueada')
  await expect(painel.locator('[data-codigo="IMD1004"]')).toContainText('Pensamento Computacional')

  const axe = await new AxeBuilder({ page }).include('main').analyze()
  expect(axe.violations.map((v) => `${v.id}: ${v.help}`)).toEqual([])

  await capturar(page, 'e4-ana-escolha', { viewport: DESKTOP })
  await capturar(page, 'e4-ana-escolha-celular', { viewport: CELULAR })
  // no celular, a lista abre logo abaixo do cartão clicado (antes do cartão seguinte)
  const yPainel = (await painel.boundingBox()).y
  expect(yPainel).toBeGreaterThan((await cartao(page, 'dados').boundingBox()).y)
  expect(yPainel).toBeLessThan((await cartao(page, 'seguranca').boundingBox()).y)
})

test('Ana escolhe a área pela primeira vez, vai para a trilha e sai do redirecionamento', async ({ page }) => {
  await entrarComo(page, 'ana', '/')
  await expect(page).toHaveURL(/\/area$/)

  // primeira escolha não pede confirmação
  await cartao(page, 'dados').getByRole('button', { name: 'Selecionar' }).click()
  await expect(page.getByRole('dialog')).toHaveCount(0)
  await expect(page).toHaveURL(/\/trilha$/)
  await expect(page.getByRole('heading', { name: 'Dados', level: 1 })).toBeVisible()
  expect(await areaNaStore(page, 'ana')).toBe('dados')

  // o Início deixa de redirecionar e mostra a área escolhida
  await page.goto('/')
  await esperarStore(page)
  await expect(page).toHaveURL(/\/$/)
  await expect(page.getByRole('heading', { name: 'Vagas de Dados' })).toBeVisible()
  await expect(indicador(page, 'Progresso da trilha').getByRole('progressbar')).toHaveAttribute('aria-valuenow', /\d+/)

  // a escolha aparece selecionada na tela de área
  await page.goto('/area')
  await expect(page.getByRole('heading', { name: 'Sua área de atuação', level: 1 })).toBeVisible()
  await expect(cartao(page, 'dados')).toHaveAttribute('data-selecionada', 'true')
  await expect(cartao(page, 'dados').getByRole('button', { name: 'Área atual' })).toBeDisabled()
  await expect(cartao(page, 'dados').getByRole('img', { name: 'Área atual' })).toBeVisible()
  await expect(page.getByTestId('perfil-ativo')).toContainText('Dados')
})

test('Bruno troca de área com aviso, o Início e a trilha mudam e o histórico continua', async ({ page }) => {
  await entrarComo(page, 'bruno', '/')
  const progressoAntes = await indicador(page, 'Progresso da trilha').getByRole('progressbar').getAttribute('aria-valuenow')
  const vagasPorArea = await page.evaluate(() => {
    const contagem = {}
    for (const v of window.degrauStore.getState().catalogo.vagas) contagem[v.areaId] = (contagem[v.areaId] ?? 0) + 1
    return contagem
  })
  await expect(page.getByRole('heading', { name: 'Vagas de Desenvolvimento Web' })).toBeVisible()
  await expect(page.locator('[data-vaga]')).toHaveCount(Math.min(3, vagasPorArea.web)) // E8: até 3 vagas no Início
  const vagasAntes = await vagasDoInicio(page)
  expect(new Set(vagasAntes.areas)).toEqual(new Set(['web']))
  const historicoAntes = await page.evaluate(() => window.degrauStore.getState().alunos.bruno.historico)

  await page.getByRole('link', { name: 'Área' }).first().click()
  await expect(page).toHaveURL(/\/area$/)
  await expect(cartao(page, 'web')).toHaveAttribute('data-selecionada', 'true')
  // a lista da área atual já vem aberta
  await expect(page.locator('[data-disciplinas-area="web"]')).toBeVisible()
  await capturar(page, 'e4-bruno-area', { viewport: DESKTOP })

  // cancelar não muda nada
  await cartao(page, 'seguranca').getByRole('button', { name: 'Selecionar' }).click()
  let dialogo = page.getByRole('dialog')
  await expect(dialogo).toBeVisible()
  await dialogo.getByRole('button', { name: 'Cancelar' }).click()
  await expect(dialogo).toHaveCount(0)
  expect(await areaNaStore(page, 'bruno')).toBe('web')

  // trocar para Dados: aviso de que a trilha e a compatibilidade mudam
  await cartao(page, 'dados').getByRole('button', { name: 'Selecionar' }).click()
  dialogo = page.getByRole('dialog', { name: 'Trocar para Dados?' })
  await expect(dialogo).toBeVisible()
  await expect(dialogo).toContainText('Sua trilha e a compatibilidade com as vagas vão mudar. O que você já cursou continua valendo.')
  await capturar(page, 'e4-bruno-troca', { viewport: DESKTOP, fullPage: false })
  await dialogo.getByRole('button', { name: 'Trocar para Dados' }).click()

  await expect(page).toHaveURL(/\/trilha$/)
  await expect(page.getByRole('heading', { name: 'Dados', level: 1 })).toBeVisible()
  expect(await areaNaStore(page, 'bruno')).toBe('dados')
  const historicoDepois = await page.evaluate(() => window.degrauStore.getState().alunos.bruno.historico)
  expect(historicoDepois).toEqual(historicoAntes)

  // o Início muda: progresso, vagas e chip da área
  await page.getByRole('link', { name: 'Início' }).first().click()
  await expect(page.getByRole('heading', { name: 'Vagas de Dados' })).toBeVisible()
  await expect(page.locator('[data-vaga]')).toHaveCount(Math.min(3, vagasPorArea.dados)) // E8: até 3 vagas no Início
  // todas as vagas mostradas são da nova área e nenhuma das de antes continua
  const vagasDepois = await vagasDoInicio(page)
  expect(new Set(vagasDepois.areas)).toEqual(new Set(['dados']))
  expect(vagasDepois.ids.filter((id) => vagasAntes.ids.includes(id))).toEqual([])
  const progressoDepois = await indicador(page, 'Progresso da trilha').getByRole('progressbar').getAttribute('aria-valuenow')
  expect(progressoDepois).not.toBe(progressoAntes)
  await expect(page.getByTestId('perfil-ativo')).toContainText('Dados')
  await capturar(page, 'e4-bruno-inicio-dados', { viewport: DESKTOP })
})

test('a área escolhida sobrevive ao recarregamento', async ({ page }) => {
  await entrarComo(page, 'bruno', '/area')
  await cartao(page, 'seguranca').getByRole('button', { name: 'Selecionar' }).click()
  await page.getByRole('dialog').getByRole('button', { name: 'Trocar para Segurança da Informação' }).click()
  await expect(page).toHaveURL(/\/trilha$/)

  await page.reload()
  await esperarStore(page)
  await expect(page).toHaveURL(/\/trilha$/)
  await expect(page.getByRole('heading', { name: 'Segurança da Informação', level: 1 })).toBeVisible()
  expect(await areaNaStore(page, 'bruno')).toBe('seguranca')

  await page.goto('/area')
  await esperarStore(page)
  await expect(cartao(page, 'seguranca')).toHaveAttribute('data-selecionada', 'true')
  await expect(cartao(page, 'web').getByRole('button', { name: 'Selecionar' })).toBeEnabled()
  await page.setViewportSize(CELULAR)
  await expect(page.locator('[data-disciplinas-area="seguranca"]')).toBeVisible()
  // sem rolagem horizontal no celular
  const sobra = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)
  expect(sobra).toBeLessThanOrEqual(0)
  await capturar(page, 'e4-bruno-area-celular', { viewport: CELULAR })
})

test('trocar de perfil sem sair da página reinicia a escolha de área', async ({ page }) => {
  await entrarComo(page, 'bruno', '/area')
  await expect(page.locator('[data-disciplinas-area="web"]')).toBeVisible()
  // troca de perfil como o diálogo do cabeçalho faz (sem navegar)
  await page.evaluate(() => window.degrauStore.getState().entrar('carla'))
  await expect(page.locator('[data-disciplinas-area="dados"]')).toBeVisible()
  await expect(page.locator('[data-disciplinas-area="web"]')).toHaveCount(0)
  await expect(cartao(page, 'dados')).toHaveAttribute('data-selecionada', 'true')
  await page.evaluate(() => window.degrauStore.getState().entrar('ana'))
  await expect(page.locator('[data-disciplinas-area]')).toHaveCount(0)
  await expect(page.getByRole('heading', { name: 'Escolha sua área', level: 1 })).toBeVisible()
})
