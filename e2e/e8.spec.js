// E8 Início (UC 04, UC 05): área, progresso da trilha, próximo passo, vagas compatíveis perto, vagas salvas,
// candidaturas e atalhos. Pronto quando os três alunos mostram Inícios diferentes e os números batem com a
// trilha (/trilha) e com o mapa (/vagas).
import { test, expect } from '@playwright/test'
import AxeBuilder from '@axe-core/playwright'
import { CELULAR, DESKTOP, capturar, coletarErros, entrarComo, esperarStore, resetarDados } from './helpers.js'

let erros

test.beforeEach(async ({ page }) => {
  erros = coletarErros(page)
  await page.setViewportSize(DESKTOP)
  await resetarDados(page)
})

test.afterEach(async () => {
  expect(erros, 'sem erros no console do navegador').toEqual([])
})

const axe = async (page) => {
  const r = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa']).analyze()
  expect(r.violations.map((v) => `${v.id}: ${v.help}`)).toEqual([])
}

const km = (texto) => texto.match(/\d+,\d km/)[0]

/** Números do Início: progresso, etapa atual, próximo passo e as vagas perto (id, compatibilidade, distância). */
async function lerInicio(page) {
  const progresso = page.locator('section').filter({ has: page.getByRole('heading', { name: 'Progresso da trilha', exact: true }) }).last()
  const proximo = page.locator('[data-proximo-passo-inicio]')
  const cartoes = page.locator('[data-vagas-perto] [data-vaga]')
  await expect(progresso).toBeVisible()
  const vagas = []
  for (const cartao of await cartoes.all()) {
    vagas.push({
      id: await cartao.getAttribute('data-vaga'),
      compat: await cartao.locator('[data-compatibilidade]').innerText(),
      nivel: await cartao.locator('[data-compatibilidade]').getAttribute('data-compatibilidade'),
      km: km(await cartao.innerText()),
    })
  }
  const texto = await progresso.innerText()
  return {
    percentual: await progresso.locator('.text-display').innerText(),
    barra: await progresso.getByRole('progressbar', { name: 'Carga horária cumprida' }).getAttribute('aria-valuenow'),
    etapas: texto.match(/(\d+) de (\d+) etapas concluídas/).slice(1).join('/'),
    ch: texto.match(/(\d+h) de (\d+h)/).slice(1).join('/'),
    etapaAtual: await proximo.locator('[data-etapa-atual]').getAttribute('data-etapa-atual'),
    // texto visível (sem o prefixo só para leitores de tela)
    tituloEtapa: await proximo.locator('[data-etapa-atual] p').first().evaluate((el) => {
      const copia = el.cloneNode(true)
      copia.querySelectorAll('.sr-only').forEach((x) => x.remove())
      return copia.textContent.trim()
    }),
    proximoPasso: await proximo.locator('[data-proximo]').evaluateAll((els) => els.map((e) => e.dataset.proximo)),
    vagas,
  }
}

/** Mesmos números lidos na página /trilha (resumo do topo). */
async function lerTrilha(page) {
  const resumo = page.locator('[data-resumo-trilha]')
  await expect(resumo).toBeVisible()
  const texto = await resumo.innerText()
  return {
    percentual: await resumo.locator('.text-display').innerText(),
    barra: await resumo.getByRole('progressbar').getAttribute('aria-valuenow'),
    etapas: texto.match(/(\d+) de (\d+) etapas concluídas/).slice(1).join('/'),
    ch: texto.match(/(\d+h) de (\d+h)/).slice(1).join('/'),
    etapaAtual: await resumo.locator('[data-etapa-atual]').getAttribute('data-etapa-atual'),
    tituloEtapa: await resumo.locator('[data-etapa-atual] p').first().innerText(),
    proximoPasso: await resumo.locator('[data-proximo]').evaluateAll((els) => els.map((e) => e.dataset.proximo)),
  }
}

/** As primeiras vagas da lista do mapa (filtros padrão: área do aluno, toda a região). */
async function lerMapa(page, n) {
  const cartoes = page.getByRole('list', { name: 'Lista de vagas' }).locator('[data-vaga]')
  await expect(cartoes.first()).toBeVisible()
  const vagas = []
  for (const cartao of (await cartoes.all()).slice(0, n)) {
    vagas.push({
      id: await cartao.getAttribute('data-vaga'),
      compat: await cartao.locator('[data-compatibilidade]').innerText(),
      nivel: await cartao.locator('[data-compatibilidade]').getAttribute('data-compatibilidade'),
      km: km(await cartao.innerText()),
    })
  }
  return vagas
}

/**
 * Layout no celular (390×844): nada vaza para os lados, as seções e cartões cabem na largura,
 * as vagas ficam empilhadas, a barra lateral vira menu e os alvos de toque têm 44px.
 */
async function conferirCelular(page) {
  expect(page.viewportSize()).toEqual(CELULAR)
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(CELULAR.width)
  await expect(page.getByRole('button', { name: 'Abrir menu' })).toBeVisible()
  await expect(page.getByRole('navigation', { name: 'Principal' })).toHaveCount(0)
  const caixas = await page
    .locator('main section, main [data-vaga], main [data-proximo], main [data-andamento], main [data-atalho], main [data-vaga-salva]')
    .evaluateAll((els) => els.map((e) => { const r = e.getBoundingClientRect(); return { left: r.left, right: r.right } }))
  expect(caixas.length).toBeGreaterThan(5)
  for (const c of caixas) {
    expect(c.left).toBeGreaterThanOrEqual(0)
    expect(c.right).toBeLessThanOrEqual(CELULAR.width)
  }
  // vagas perto empilhadas numa coluna
  const lefts = await page.locator('[data-vagas-perto] [data-vaga]').evaluateAll((els) => els.map((e) => Math.round(e.getBoundingClientRect().left)))
  expect(new Set(lefts).size).toBe(1)
  // alvos de toque
  const alturas = await page
    .locator('main [data-proximo], main [data-andamento], main [data-atalho], main [data-vaga-salva]')
    .evaluateAll((els) => els.map((e) => e.getBoundingClientRect().height))
  for (const h of alturas) expect(h).toBeGreaterThanOrEqual(44)
}

const esperado = {
  bruno: { nome: 'Bruno Henrique', area: 'Desenvolvimento Web', percentual: '55%', etapas: '2/5', etapaAtual: 'web-3', salva: 'v03' },
  carla: { nome: 'Carla Menezes', area: 'Dados', percentual: '91%', etapas: '4/5', etapaAtual: 'dados-5', salva: 'v07' },
}

for (const [id, e] of Object.entries(esperado)) {
  test(`${e.nome}: os números do Início batem com a trilha e com o mapa`, async ({ page }) => {
    await entrarComo(page, id, '/')
    await expect(page.getByRole('heading', { level: 1, name: `Olá, ${e.nome}` })).toBeVisible()
    await expect(page.locator('main [data-area]').first()).toContainText(e.area)

    const inicio = await lerInicio(page)
    expect(inicio.percentual).toBe(e.percentual)
    expect(`${inicio.barra}%`).toBe(e.percentual)
    expect(inicio.etapas).toBe(e.etapas)
    expect(inicio.etapaAtual).toBe(e.etapaAtual)
    expect(inicio.proximoPasso.length).toBeGreaterThan(0)
    // degraus: as concluídas, a atual e as futuras
    const degraus = page.locator('[data-degrau]')
    await expect(degraus).toHaveCount(5)
    await expect(page.locator('[data-degrau][data-estado="concluida"]')).toHaveCount(Number(e.etapas.split('/')[0]))
    await expect(page.locator(`[data-degrau="${e.etapaAtual}"]`)).toHaveAttribute('data-estado', 'atual')

    // até 3 vagas, só da área do aluno, ordenadas por compatibilidade e depois distância
    expect(inicio.vagas).toHaveLength(3)
    const ordem = { alta: 0, parcial: 1, baixa: 2 }
    const kmNum = (t) => Number(t.replace(' km', '').replace(',', '.'))
    for (let i = 1; i < inicio.vagas.length; i++) {
      const [a, b] = [inicio.vagas[i - 1], inicio.vagas[i]]
      expect(ordem[a.nivel] < ordem[b.nivel] || (a.nivel === b.nivel && kmNum(a.km) <= kmNum(b.km))).toBe(true)
    }
    const areaDasVagas = await page.evaluate(
      (ids) => ids.map((v) => window.degrauStore.getState().catalogo.vagas.find((x) => x.id === v).areaId),
      inicio.vagas.map((v) => v.id),
    )
    const areaAluno = await page.evaluate((a) => window.degrauStore.getState().alunos[a].areaId, id)
    expect(new Set(areaDasVagas)).toEqual(new Set([areaAluno]))

    // vaga salva do seed
    await expect(page.locator(`[data-vagas-salvas] [data-vaga-salva="${e.salva}"]`)).toBeVisible()
    await expect(page.locator('[data-candidaturas]')).toHaveCount(0)

    await capturar(page, `e8-${id}`, { viewport: DESKTOP })
    await axe(page)
    await capturar(page, `e8-${id}-celular`, { viewport: CELULAR })
    await conferirCelular(page)
    await axe(page)
    await page.setViewportSize(DESKTOP)

    // a trilha mostra os mesmos números
    await page.getByRole('navigation', { name: 'Principal' }).getByRole('link', { name: 'Trilha' }).click()
    await expect(page).toHaveURL(/\/trilha$/)
    const trilha = await lerTrilha(page)
    expect(trilha.percentual).toBe(inicio.percentual)
    expect(trilha.barra).toBe(inicio.barra)
    expect(trilha.etapas).toBe(inicio.etapas)
    expect(trilha.ch).toBe(inicio.ch)
    expect(trilha.etapaAtual).toBe(inicio.etapaAtual)
    expect(trilha.tituloEtapa).toBe(inicio.tituloEtapa.replace(/^Etapa /, ''))
    expect(trilha.proximoPasso).toEqual(inicio.proximoPasso)

    // o mapa mostra as mesmas vagas no topo da lista, com a mesma compatibilidade e distância
    await page.getByRole('navigation', { name: 'Principal' }).getByRole('link', { name: 'Vagas' }).click()
    await expect(page).toHaveURL(/\/vagas$/)
    expect(await lerMapa(page, 3)).toEqual(inicio.vagas)
  })
}

test('o próximo passo leva à disciplina na trilha e os cartões levam ao detalhe da vaga e ao mapa', async ({ page }) => {
  await entrarComo(page, 'bruno', '/')
  const { proximoPasso, vagas } = await lerInicio(page)
  const codigo = proximoPasso[0]
  const etapaDoCodigo = await page.evaluate(
    (c) => window.degrauStore.getState().catalogo.areas.web.etapas.find((e) => e.disciplinas.includes(c)).id,
    codigo,
  )
  await page.locator(`[data-proximo="${codigo}"]`).click()
  await expect(page).toHaveURL(new RegExp(`/trilha\\?etapa=${etapaDoCodigo}&disciplina=${codigo}$`))
  await expect(page.getByRole('dialog')).toHaveAttribute('data-detalhe-disciplina', codigo)
  await expect(page.locator(`[data-vista-grafo] [data-etapa="${etapaDoCodigo}"]`)).toHaveAttribute('data-destacada', 'true')

  // "Cursando agora" também leva à disciplina na trilha
  await page.goto('/')
  const andamento = page.locator('[data-andamento]').first()
  const codigoAndamento = await andamento.getAttribute('data-andamento')
  await andamento.click()
  await expect(page).toHaveURL(new RegExp(`/trilha\\?etapa=web-\\d&disciplina=${codigoAndamento}$`))
  await expect(page.getByRole('dialog')).toHaveAttribute('data-detalhe-disciplina', codigoAndamento)

  // "Ver etapa" sem disciplina
  await page.goto('/')
  await page.getByRole('link', { name: /Ver etapa 3 na trilha/ }).click()
  await expect(page).toHaveURL(/\/trilha\?etapa=web-3$/)
  await expect(page.getByRole('dialog')).toHaveCount(0)

  // cartão de vaga → detalhe
  await page.goto('/')
  await page.locator(`[data-vagas-perto] [data-vaga="${vagas[0].id}"]`).click()
  await expect(page).toHaveURL(new RegExp(`/vagas/${vagas[0].id}$`))
  await expect(page.getByTestId('compatibilidade')).toHaveAttribute('data-nivel', vagas[0].nivel)
  await expect(page.getByTestId('distancia')).toContainText(vagas[0].km)

  // "Ver todas no mapa" e atalhos
  await page.goto('/')
  await page.locator('[data-vagas-perto]').getByRole('link', { name: 'Ver todas no mapa' }).click()
  await expect(page).toHaveURL(/\/vagas$/)
  for (const [rota, url] of [['/area', /\/area$/], ['/trilha', /\/trilha$/], ['/vagas', /\/vagas$/]]) {
    await page.goto('/')
    await page.locator(`[data-atalho="${rota}"]`).click()
    await expect(page).toHaveURL(url)
  }
})

test('Ana escolhe a área e chega a um Início coerente', async ({ page }) => {
  await entrarComo(page, 'ana', '/')
  await expect(page).toHaveURL(/\/area$/)
  await page.locator('[data-area-card="seguranca"]').getByRole('button', { name: 'Selecionar' }).click()
  await expect(page).toHaveURL(/\/trilha$/)
  const trilha = await lerTrilha(page)

  await page.getByRole('navigation', { name: 'Principal' }).getByRole('link', { name: 'Início' }).click()
  await expect(page).toHaveURL(/\/$/)
  await expect(page.getByRole('heading', { level: 1, name: 'Olá, Ana Beatriz' })).toBeVisible()
  await expect(page.locator('main [data-area="seguranca"]').first()).toContainText('Segurança da Informação')
  await expect(page.getByRole('heading', { name: 'Vagas de Segurança da Informação perto de você' })).toBeVisible()

  const inicio = await lerInicio(page)
  expect(inicio.percentual).toBe(trilha.percentual)
  expect(inicio.etapas).toBe(trilha.etapas)
  expect(inicio.ch).toBe(trilha.ch)
  expect(inicio.etapaAtual).toBe('seguranca-1')
  expect(inicio.proximoPasso).toEqual(trilha.proximoPasso)
  expect(inicio.vagas.length).toBeGreaterThan(0)
  expect(inicio.vagas.length).toBeLessThanOrEqual(3)
  // sem nenhuma vaga de alta compatibilidade, o Início aponta o próximo passo
  if (!inicio.vagas.some((v) => v.nivel === 'alta')) {
    await expect(page.locator('[data-vagas-perto]')).toContainText('Cada disciplina do próximo passo')
  }

  // sem vagas salvas: estado vazio com atalho para o mapa
  const salvas = page.locator('[data-vagas-salvas]')
  await expect(salvas).toContainText('Nenhuma vaga salva ainda')
  await capturar(page, 'e8-ana', { viewport: DESKTOP })
  await axe(page)
  await capturar(page, 'e8-ana-celular', { viewport: CELULAR })
  await conferirCelular(page)
  await page.setViewportSize(DESKTOP)
  await salvas.getByRole('link', { name: 'Explorar o mapa de vagas' }).click()
  await expect(page).toHaveURL(/\/vagas$/)
  expect(await lerMapa(page, inicio.vagas.length)).toEqual(inicio.vagas)
})

test('os três alunos mostram Inícios diferentes', async ({ page }) => {
  await page.evaluate(() => window.degrauStore.getState().definirArea('ana', 'dados'))
  const resumo = {}
  for (const id of ['ana', 'bruno', 'carla']) {
    await entrarComo(page, id, '/')
    const r = await lerInicio(page)
    resumo[id] = JSON.stringify([r.percentual, r.etapaAtual, r.proximoPasso, r.vagas.map((v) => `${v.id}:${v.compat}:${v.km}`)])
    resumo[`${id}-titulo`] = await page.getByRole('heading', { level: 1 }).innerText()
  }
  expect(new Set([resumo.ana, resumo.bruno, resumo.carla]).size).toBe(3)
  expect(new Set([resumo['ana-titulo'], resumo['bruno-titulo'], resumo['carla-titulo']]).size).toBe(3)
})

test('vagas salvas e candidaturas registradas acompanham a store', async ({ page }) => {
  await entrarComo(page, 'carla', '/')
  await expect(page.locator('[data-vaga-salva]')).toHaveCount(1)

  // salvar no detalhe da vaga aparece no Início
  await page.goto('/vagas/v09')
  await page.getByRole('button', { name: 'Salvar vaga' }).click()
  await page.getByRole('navigation', { name: 'Principal' }).getByRole('link', { name: 'Início' }).click()
  await expect(page.locator('[data-vaga-salva]')).toHaveCount(2)
  await expect(page.locator('[data-vagas-salvas]')).toContainText('2 vagas')

  // candidatura registrada (pela store, como o E7 grava) aparece com a data
  await page.evaluate(() => window.degrauStore.getState().registrarCandidatura('carla', 'v07', '2026-12-10T15:00:00.000Z'))
  const candidaturas = page.locator('[data-candidaturas]')
  await expect(candidaturas.locator('[data-candidatura="v07"]')).toContainText('registrada em 10/12/2026')
  await expect(candidaturas.locator('[data-candidatura="v07"] [data-compatibilidade]')).toHaveAttribute('data-compatibilidade', 'alta')
  await capturar(page, 'e8-carla-candidatura', { viewport: DESKTOP })
  await capturar(page, 'e8-carla-candidatura-celular', { viewport: CELULAR })
  await conferirCelular(page)
  await page.setViewportSize(DESKTOP)

  // persiste no reload
  await page.reload()
  await esperarStore(page)
  await expect(candidaturas.locator('[data-candidatura="v07"]')).toBeVisible()

  // remover as salvas mostra o estado vazio com atalho para o mapa
  await page.evaluate(() => {
    const s = window.degrauStore.getState()
    for (const id of [...s.alunos.carla.vagasSalvas]) s.alternarVagaSalva('carla', id)
  })
  await expect(page.locator('[data-vagas-salvas]')).toContainText('Nenhuma vaga salva ainda')
  await expect(page.locator('[data-vagas-salvas]').getByRole('link', { name: 'Explorar o mapa de vagas' })).toBeVisible()
})

test('trilha concluída: o Início comemora e aponta para as vagas', async ({ page }) => {
  await entrarComo(page, 'carla', '/')
  await page.evaluate(() => {
    const s = window.degrauStore.getState()
    const codigos = [...new Set(s.catalogo.areas.dados.etapas.flatMap((e) => e.disciplinas))]
    for (const c of codigos) s.definirDisciplina('carla', c, 'aprovado', '2026.2')
  })
  const proximo = page.locator('[data-proximo-passo-inicio]')
  await expect(proximo).toContainText('Trilha concluída')
  await expect(page.locator('[data-degrau][data-estado="concluida"]')).toHaveCount(5)
  await expect(page.getByRole('progressbar', { name: 'Carga horária cumprida' })).toHaveAttribute('aria-valuenow', '100')
  await proximo.getByRole('link', { name: 'Ver vagas no mapa' }).click()
  await expect(page).toHaveURL(/\/vagas$/)
})
