// E6 Mapa de vagas (UC 05): o aluno vê as vagas perto dele em Natal, filtra e chega ao detalhe pelo mapa ou pela lista.
import { test, expect } from '@playwright/test'
import AxeBuilder from '@axe-core/playwright'
import { CELULAR, DESKTOP, capturar, coletarErros, entrarComo, resetarDados } from './helpers.js'

// PNG 1×1 cinza-claro: os tiles do OpenStreetMap são interceptados para os testes não dependerem de rede.
const TILE_VAZIO = Buffer.from(
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAIAAACQd1PeAAAADElEQVR4nGN4//49AAWeAs7uCxfEAAAAAElFTkSuQmCC',
  'base64',
)

let erros

test.beforeEach(async ({ page }) => {
  erros = coletarErros(page)
  await page.route(/tile\.openstreetmap\.org/, (rota) => rota.fulfill({ status: 200, contentType: 'image/png', body: TILE_VAZIO }))
  await resetarDados(page)
})

test.afterEach(async () => {
  expect(erros, 'sem erros no console do navegador').toEqual([])
})

const pins = (page) => page.locator('[data-vaga-pin]')
const cartoes = (page) => page.getByRole('list', { name: 'Lista de vagas' }).locator('[data-vaga]')
const contagem = (page) => page.getByTestId('contagem-vagas')
const pin = (page, id) => page.locator(`[data-vaga-pin="${id}"]`)
const cartao = (page, id) => page.getByRole('list', { name: 'Lista de vagas' }).locator(`[data-vaga="${id}"]`)

async function idsDaLista(page) {
  return cartoes(page).evaluateAll((els) => els.map((e) => e.dataset.vaga))
}

/** Dados da vaga direto da store, para os testes não repetirem o seed. */
async function vagaDaStore(page, id) {
  return page.evaluate((vagaId) => {
    const { titulo, empresa, requisitos } = window.degrauStore.getState().catalogo.vagas.find((v) => v.id === vagaId)
    return { titulo, empresa, totalRequisitos: requisitos.length }
  }, id)
}

async function totalDaArea(page, areaId) {
  return page.evaluate((a) => window.degrauStore.getState().catalogo.vagas.filter((v) => v.areaId === a).length, areaId)
}

const escapar = (texto) => texto.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')

/**
 * Espera o mapa parar (sem pan/zoom em andamento: o MapaVagas marca `data-em-movimento` no contêiner).
 * Clicar num pin durante uma animação acerta o lugar errado: o clique cai no mapa, que fecha o resumo.
 */
async function esperarMapaParado(page) {
  await expect(page.locator('.leaflet-container')).not.toHaveAttribute('data-em-movimento')
  await expect(page.locator('.leaflet-map-pane')).not.toHaveClass(/leaflet-zoom-anim/)
}

/**
 * Clica no pin como uma pessoa faria: só depois de ele estar dentro da área visível do mapa e com o mapa parado.
 * O resumo aberto de outra vaga desloca o mapa (auto-pan) e pode deixar o pin fora da área recortada do
 * contêiner; aí o Playwright rola o contêiner até o pin, o Leaflet desfaz essa rolagem (evento scroll) e o
 * clique cai no mapa, que fecha o resumo sem selecionar nada. Focar o pin faz o Leaflet trazê-lo para
 * dentro do mapa (autoPanOnFocus).
 */
async function clicarNoPin(page, id, { selecionado = true } = {}) {
  await esperarMapaParado(page)
  await pin(page, id).focus()
  await esperarMapaParado(page)
  await expect(pin(page, id)).toBeInViewport({ ratio: 1 })
  await pin(page, id).click()
  await expect(pin(page, id)).toHaveAttribute('aria-pressed', String(selecionado))
  await esperarMapaParado(page)
}

async function abrirMapa(page, aluno = 'bruno') {
  await entrarComo(page, aluno, '/vagas')
  await expect(page.getByTestId('titulo-pagina')).toHaveText('Mapa de vagas')
  await expect(page.locator('.leaflet-container')).toHaveCount(1)
  await expect(contagem(page)).toBeVisible()
  await expect(pins(page).first()).toBeAttached()
  await esperarMapaParado(page)
}

test('Bruno vê as vagas da área dele no mapa e na lista, ordenadas por compatibilidade e distância', async ({ page }) => {
  await abrirMapa(page)
  const web = await page.evaluate(() => window.degrauStore.getState().catalogo.vagas.filter((v) => v.areaId === 'web').map((v) => v.id))

  await expect(contagem(page)).toContainText(`${web.length} vagas`)
  await expect(contagem(page)).toHaveAttribute('aria-live', 'polite')
  await expect(pins(page)).toHaveCount(web.length)
  await expect(cartoes(page)).toHaveCount(web.length)

  // todo pin tem cartão na lista, e só aparecem vagas da área escolhida
  const naLista = await idsDaLista(page)
  const noMapa = await pins(page).evaluateAll((els) => els.map((e) => e.dataset.vagaPin))
  expect([...naLista].sort()).toEqual([...web].sort())
  expect([...noMapa].sort()).toEqual([...web].sort())
  await expect(page.getByLabel('Área')).toHaveValue('web')

  // pin com aria-label completo e compatibilidade em texto
  const v02 = pin(page, 'v02')
  const dadosV02 = await vagaDaStore(page, 'v02')
  const kmV02 = (await cartao(page, 'v02').textContent()).match(/\d+,\d km/)[0]
  const nivelV02 = await cartao(page, 'v02').locator('[data-compatibilidade]').getAttribute('data-compatibilidade')
  await expect(v02).toHaveAttribute(
    'aria-label',
    new RegExp(
      `^${escapar(dadosV02.titulo)}, ${escapar(dadosV02.empresa)}, compatibilidade ${nivelV02} \\(\\d de ${dadosV02.totalRequisitos} requisitos\\), ${kmV02}$`,
    ),
  )
  await expect(v02).toHaveAttribute('data-compatibilidade', nivelV02)
  const dadosV03 = await vagaDaStore(page, 'v03')
  await expect(page.getByRole('button', { name: new RegExp(`^${escapar(dadosV03.titulo)}, ${escapar(dadosV03.empresa)}, compatibilidade`) })).toBeVisible()

  // pin do aluno em Lagoa Nova e atribuição do OpenStreetMap visível
  await expect(page.getByRole('img', { name: 'Sua posição: Lagoa Nova' })).toBeVisible()
  await expect(page.locator('.leaflet-control-attribution')).toContainText('OpenStreetMap')
  await expect(page.locator('.leaflet-control-attribution').getByRole('link', { name: 'OpenStreetMap' })).toBeVisible()

  // ordem: compatibilidade (alta → baixa) e, no empate, a mais perto primeiro
  const ordem = await cartoes(page).evaluateAll((els) =>
    els.map((e) => ({
      nivel: e.querySelector('[data-compatibilidade]').dataset.compatibilidade,
      km: Number(e.textContent.match(/(\d+,\d) km/)[1].replace(',', '.')),
    })),
  )
  const peso = { alta: 0, parcial: 1, baixa: 2 }
  for (let i = 1; i < ordem.length; i++) {
    expect(peso[ordem[i - 1].nivel]).toBeLessThanOrEqual(peso[ordem[i].nivel])
    if (ordem[i - 1].nivel === ordem[i].nivel) expect(ordem[i - 1].km).toBeLessThanOrEqual(ordem[i].km)
  }
  expect(ordem[0].nivel).toBe('alta')

  await capturar(page, 'e6-mapa-desktop', { viewport: DESKTOP, fullPage: false })
})

test('filtros mudam a contagem, o mapa e a lista; estado vazio oferece ampliar o raio', async ({ page }) => {
  await abrirMapa(page)
  const web = await totalDaArea(page, 'web')
  await expect(contagem(page)).toContainText(`${web} vagas`)
  const circulo = page.locator('.leaflet-overlay-pane path')
  await expect(circulo).toHaveCount(0)

  // raio de 2 km: só a vaga de Lagoa Nova, com o círculo no mapa
  await page.getByLabel('Distância').selectOption('2')
  await expect(contagem(page)).toContainText('1 vaga')
  await expect(contagem(page)).toContainText('em até 2 km de você')
  await expect(pins(page)).toHaveCount(1)
  await expect(cartoes(page)).toHaveCount(1)
  await expect(circulo).toHaveCount(1)
  expect(await idsDaLista(page)).toEqual(['v02'])

  await page.getByLabel('Distância').selectOption('10')
  await expect(contagem(page)).toContainText(`${web} vagas`)

  // nível e modalidade
  await page.getByLabel('Nível').selectOption('junior')
  await expect(contagem(page)).toContainText('2 vagas')
  await expect(pins(page)).toHaveCount(2)
  await page.getByLabel('Modalidade').selectOption('remoto')
  await expect(contagem(page)).toContainText('1 vaga')
  expect(await idsDaLista(page)).toEqual(['v04'])

  // limpar volta ao padrão (área do aluno, toda a região)
  await page.getByRole('button', { name: 'Limpar filtros' }).click()
  await expect(contagem(page)).toContainText(`${web} vagas`)
  await expect(circulo).toHaveCount(0)
  await expect(page.getByRole('button', { name: 'Limpar filtros' })).toHaveCount(0)

  // todas as áreas
  await page.getByLabel('Área').selectOption('todas')
  const total = await page.evaluate(() => window.degrauStore.getState().catalogo.vagas.length)
  await expect(contagem(page)).toContainText(`${total} vagas`)
  await expect(pins(page)).toHaveCount(total)

  // vazio: segurança a 2 km
  await page.getByLabel('Área').selectOption('seguranca')
  await page.getByLabel('Distância').selectOption('2')
  await expect(contagem(page)).toContainText('0 vagas')
  await expect(pins(page)).toHaveCount(0)
  await expect(page.getByText('Nenhuma vaga neste raio')).toBeVisible()
  await expect(page.getByRole('img', { name: 'Sua posição: Lagoa Nova' })).toBeVisible()
  await capturar(page, 'e6-filtro-vazio', { viewport: DESKTOP, fullPage: false })

  await page.getByRole('button', { name: 'Ampliar para 10 km' }).click()
  await expect(page.getByLabel('Distância')).toHaveValue('10')
  await expect(contagem(page)).toContainText('3 vagas')
  await expect(pins(page)).toHaveCount(3)
  await capturar(page, 'e6-filtro-raio', { viewport: DESKTOP, fullPage: false })
})

test('padrão pela área: aluno sem área vê todas; Carla vê só Dados a partir de Ponta Negra', async ({ page }) => {
  await abrirMapa(page, 'ana')
  const total = await page.evaluate(() => window.degrauStore.getState().catalogo.vagas.length)
  await expect(page.getByLabel('Área')).toHaveValue('todas')
  await expect(contagem(page)).toContainText(`${total} vagas`)
  await expect(pins(page)).toHaveCount(total)
  await expect(page.getByRole('img', { name: 'Sua posição: Alecrim' })).toBeVisible()

  await page.evaluate(() => window.degrauStore.getState().entrar('carla'))
  await page.goto('/vagas')
  await expect(page.getByLabel('Área')).toHaveValue('dados')
  await expect(page.getByRole('img', { name: 'Sua posição: Ponta Negra' })).toBeVisible()
  const dados = await page.evaluate(() => window.degrauStore.getState().catalogo.vagas.filter((v) => v.areaId === 'dados').length)
  await expect(contagem(page)).toContainText(`${dados} vagas de Dados`)
  await expect(pins(page)).toHaveCount(dados)
  await expect(cartoes(page)).toHaveCount(dados)
})

test('clicar no pin destaca o cartão e abre o resumo; "Ver detalhes" leva à vaga', async ({ page }) => {
  await abrirMapa(page)
  await clicarNoPin(page, 'v03')
  await expect(pin(page, 'v03')).toHaveClass(/pin-selecionado/)
  await expect(cartao(page, 'v03')).toHaveAttribute('aria-expanded', 'true')
  await expect(cartao(page, 'v03')).toHaveClass(/bg-imd-blue-50/)
  await expect(cartao(page, 'v03')).toBeInViewport()
  await expect(page.locator('[data-selecionada]')).toHaveCount(1)

  const popup = page.locator('.leaflet-popup')
  await expect(popup).toBeVisible()
  const v03 = await vagaDaStore(page, 'v03')
  await expect(popup).toContainText(v03.titulo)
  await expect(popup).toContainText(v03.empresa)
  const nivelV03 = await pin(page, 'v03').getAttribute('data-compatibilidade')
  await expect(popup.locator(`[data-compatibilidade="${nivelV03}"]`)).toBeVisible()
  await capturar(page, 'e6-pin-selecionado', { viewport: DESKTOP, fullPage: false })

  // outro pin troca a seleção
  await clicarNoPin(page, 'v04')
  await expect(pin(page, 'v03')).toHaveAttribute('aria-pressed', 'false')
  await expect(cartao(page, 'v04')).toHaveAttribute('aria-expanded', 'true')
  await expect(page.locator('[data-selecionada]')).toHaveCount(1)
  await expect(popup).toHaveCount(1)
  await expect(popup).toContainText((await vagaDaStore(page, 'v04')).empresa)

  await popup.getByRole('link', { name: /Ver detalhes/ }).click()
  await expect(page).toHaveURL(/\/vagas\/v04$/)
  await expect(page.getByTestId('titulo-pagina')).toHaveText('Detalhe da vaga')
})

test('clicar no cartão destaca o pin e abre o resumo; "Ver detalhes" da lista leva à vaga', async ({ page }) => {
  await abrirMapa(page)
  await cartao(page, 'v06').click()
  await expect(cartao(page, 'v06')).toHaveAttribute('aria-expanded', 'true')
  await expect(pin(page, 'v06')).toHaveAttribute('aria-pressed', 'true')
  await expect(pin(page, 'v06')).toHaveClass(/pin-selecionado/)
  const popup = page.locator('.leaflet-popup')
  await expect(popup).toBeVisible()
  await expect(popup.locator('[data-resumo-mapa="v06"]')).toBeVisible()

  const resumo = page.locator('[data-resumo-lista="v06"]')
  await expect(resumo).toBeVisible()
  await expect(resumo).toContainText(/Você atende \d de \d requisitos/)
  await capturar(page, 'e6-cartao-selecionado', { viewport: DESKTOP, fullPage: false })

  // clicar de novo no cartão fecha o resumo e tira o destaque
  await cartao(page, 'v06').click()
  await expect(pin(page, 'v06')).toHaveAttribute('aria-pressed', 'false')
  await expect(resumo).toHaveCount(0)
  await expect(popup).toHaveCount(0)

  // pelo teclado
  await cartao(page, 'v02').focus()
  await page.keyboard.press('Enter')
  await expect(pin(page, 'v02')).toHaveAttribute('aria-pressed', 'true')
  await page.locator('[data-resumo-lista="v02"]').getByRole('link', { name: /Ver detalhes/ }).click()
  await expect(page).toHaveURL(/\/vagas\/v02$/)
})

test('celular: lista aberta por padrão e alternância entre lista e mapa', async ({ page }) => {
  await page.setViewportSize(CELULAR)
  await abrirMapa(page)
  const abaLista = page.getByRole('tab', { name: 'Lista' })
  const abaMapa = page.getByRole('tab', { name: 'Mapa' })
  await expect(abaLista).toHaveAttribute('aria-selected', 'true')
  await expect(cartoes(page).first()).toBeVisible()
  await expect(page.locator('.leaflet-container')).toBeHidden()
  const web = await totalDaArea(page, 'web')
  await expect(contagem(page)).toContainText(`${web} vagas`)
  await capturar(page, 'e6-celular-lista', { viewport: CELULAR, fullPage: false })

  await abaMapa.click()
  await expect(abaMapa).toHaveAttribute('aria-selected', 'true')
  await expect(page.locator('.leaflet-container')).toBeVisible()
  await expect(cartoes(page).first()).toBeHidden()
  await expect(pins(page)).toHaveCount(web)
  await clicarNoPin(page, 'v02')
  await expect(page.locator('.leaflet-popup')).toContainText((await vagaDaStore(page, 'v02')).titulo)
  await capturar(page, 'e6-celular-mapa', { viewport: CELULAR, fullPage: false })

  // a seleção feita no mapa aparece destacada na lista
  await abaLista.click()
  await expect(cartao(page, 'v02')).toHaveAttribute('aria-expanded', 'true')

  // da lista para o mapa com a vaga aberta
  await cartao(page, 'v01').click()
  await page.locator('[data-resumo-lista="v01"]').getByRole('button', { name: 'Ver no mapa' }).click()
  await expect(abaMapa).toHaveAttribute('aria-selected', 'true')
  // o resumo anterior (v02) sai com a animação de fade do Leaflet
  await expect(page.locator('.leaflet-popup')).toHaveCount(1)
  const popup = page.locator('.leaflet-popup')
  await expect(popup).toContainText((await vagaDaStore(page, 'v01')).titulo)
  await popup.getByRole('link', { name: /Ver detalhes/ }).click()
  await expect(page).toHaveURL(/\/vagas\/v01$/)
})

test('acessibilidade básica (axe) no mapa com uma vaga selecionada', async ({ page }) => {
  await abrirMapa(page)
  await cartao(page, 'v02').click()
  await expect(page.locator('.leaflet-popup')).toBeVisible()
  const resultado = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa']).analyze()
  expect(resultado.violations.map((v) => `${v.id}: ${v.help} (${v.nodes.map((n) => n.target.join(' ')).join(', ')})`)).toEqual([])
})

test('segundo clique no pin aberto fecha o resumo e tira o destaque do cartão', async ({ page }) => {
  await abrirMapa(page)
  const popup = page.locator('.leaflet-popup')
  await clicarNoPin(page, 'v04')
  await expect(popup).toHaveCount(1)
  await expect(cartao(page, 'v04')).toHaveAttribute('aria-expanded', 'true')

  await clicarNoPin(page, 'v04', { selecionado: false })
  await expect(popup).toHaveCount(0)
  await expect(cartao(page, 'v04')).toHaveAttribute('aria-expanded', 'false')
  await expect(page.locator('[data-selecionada]')).toHaveCount(0)

  // e um terceiro clique abre de novo, em sincronia
  await clicarNoPin(page, 'v04')
  await expect(popup).toHaveCount(1)
  await expect(cartao(page, 'v04')).toHaveAttribute('aria-expanded', 'true')
})

test('teclado no pin: Enter abre o resumo com foco em "Ver detalhes"; Esc fecha e devolve o foco ao pin', async ({ page }) => {
  await abrirMapa(page)
  const popup = page.locator('.leaflet-popup')
  // focar o pin pode fazer o Leaflet trazê-lo para dentro do mapa (autoPanOnFocus): espera parar
  await pin(page, 'v04').focus()
  await esperarMapaParado(page)
  await page.keyboard.press('Enter')
  await expect(popup).toHaveCount(1)
  await expect(cartao(page, 'v04')).toHaveAttribute('aria-expanded', 'true')
  await expect(popup.getByRole('link', { name: /Ver detalhes/ })).toBeFocused()

  // Esc dentro do resumo
  await page.keyboard.press('Escape')
  await expect(popup).toHaveCount(0)
  await expect(pin(page, 'v04')).toBeFocused()
  await expect(cartao(page, 'v04')).toHaveAttribute('aria-expanded', 'false')

  // Esc com o foco no pin
  await esperarMapaParado(page)
  await page.keyboard.press('Enter')
  await expect(popup).toHaveCount(1)
  await pin(page, 'v04').focus()
  await esperarMapaParado(page)
  await page.keyboard.press('Escape')
  await expect(popup).toHaveCount(0)
  await expect(pin(page, 'v04')).toBeFocused()
  await expect(pin(page, 'v04')).toHaveAttribute('aria-pressed', 'false')

  // selecionar pela lista não tira o foco do cartão
  await cartao(page, 'v02').focus()
  await page.keyboard.press('Enter')
  await expect(popup).toHaveCount(1)
  await expect(cartao(page, 'v02')).toBeFocused()
})

test('mudar os filtros limpa a seleção e a contagem é anunciada de novo mesmo com o mesmo texto', async ({ page }) => {
  await abrirMapa(page)
  await cartao(page, 'v02').click()
  await expect(page.locator('[data-selecionada]')).toHaveCount(1)
  const anuncio = contagem(page).locator('[data-anuncio]')
  const antes = await anuncio.getAttribute('data-anuncio')

  await page.getByLabel('Distância').selectOption('10')
  await expect(page.locator('[data-selecionada]')).toHaveCount(0)
  await expect(page.locator('.leaflet-popup')).toHaveCount(0)
  await expect(anuncio).not.toHaveAttribute('data-anuncio', antes)

  // limpar e voltar ao mesmo filtro: texto igual, nó novo na região aria-live
  const texto = await contagem(page).textContent()
  const marca = await anuncio.evaluate((el) => (el.dataset.marca = 'velho'))
  expect(marca).toBe('velho')
  await page.getByRole('button', { name: 'Limpar filtros' }).click()
  await page.getByLabel('Distância').selectOption('10')
  await expect(contagem(page)).toHaveText(texto)
  await expect(anuncio).not.toHaveAttribute('data-marca', 'velho')
})
