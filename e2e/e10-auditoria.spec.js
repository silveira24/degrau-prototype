// E10 Polimento: auditoria de todas as telas no desktop (1440×900) e no celular (390×844).
// Capturas em e2e/screenshots/e10-<tela>-<dispositivo>.png; axe sem violações sérias ou críticas;
// fonte Hind; selos com ícone + texto; alvos de toque de 44px no celular; teclado; sem rolagem horizontal.
import { test, expect } from '@playwright/test'
import AxeBuilder from '@axe-core/playwright'
import { CELULAR, DESKTOP, capturar, coletarErros, entrarComo, hindDisponivel, resetarDados } from './helpers'

// PNG 1×1: os tiles do OpenStreetMap são interceptados para a auditoria não depender de rede.
const TILE_VAZIO = Buffer.from(
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8/5+hHgAHggJ/PchI7wAAAABJRU5ErkJggg==',
  'base64',
)

test.beforeEach(async ({ page }) => {
  await page.route(/tile\.openstreetmap\.org/, (rota) => rota.fulfill({ status: 200, contentType: 'image/png', body: TILE_VAZIO }))
})

/** Telas auditadas: quem entra, a rota e um texto que prova que a tela carregou. */
const TELAS = [
  { nome: 'login', aluno: null, rota: '/login', pronta: (p) => p.getByRole('button', { name: /Entrar com conta institucional/ }) },
  { nome: 'inicio', selos: true, aluno: 'bruno', rota: '/', pronta: (p) => p.getByRole('heading', { name: /Vagas de .* perto de você/ }) },
  { nome: 'area', aluno: 'ana', rota: '/area', pronta: (p) => p.getByRole('heading', { level: 2, name: 'Dados' }) },
  { nome: 'trilha', selos: true, aluno: 'bruno', rota: '/trilha', pronta: (p) => p.getByText('Próximo passo').first() },
  { nome: 'vagas', selos: true, aluno: 'bruno', rota: '/vagas', pronta: (p) => p.getByRole('list', { name: 'Lista de vagas' }) },
  { nome: 'vaga', selos: true, aluno: 'bruno', rota: '/vagas/v01', pronta: (p) => p.getByRole('heading', { level: 1 }) },
  { nome: 'perfil', aluno: 'bruno', rota: '/perfil', pronta: (p) => p.getByRole('heading', { name: /Disciplinas cursadas/ }) },
  { nome: 'nao-encontrada', aluno: 'bruno', rota: '/pagina-que-nao-existe', pronta: (p) => p.getByRole('heading', { name: 'Página não encontrada' }) },
]

const DISPOSITIVOS = [
  { nome: 'desktop', viewport: DESKTOP },
  { nome: 'celular', viewport: CELULAR },
]

async function abrir(page, tela, viewport) {
  await page.setViewportSize(viewport)
  await resetarDados(page)
  if (tela.aluno) await entrarComo(page, tela.aluno, tela.rota)
  else await page.goto(tela.rota)
  await expect(tela.pronta(page)).toBeVisible()
}

/** Elementos interativos visíveis menores que `minimo` px (largura ou altura), fora de texto corrido. */
async function alvosPequenos(page, minimo) {
  return page.evaluate((min) => {
    const seletor = 'a[href], button, input, select, textarea, summary, [role="button"], [role="tab"], [role="link"], [role="checkbox"], [role="radio"], [role="combobox"], [tabindex="0"]'
    const fora = []
    for (const el of document.querySelectorAll(seletor)) {
      // pins do mapa (gota de 32px do DESIGN.md): a lista ao lado é a alternativa equivalente (WCAG 2.5.8)
      if (el.closest('[aria-hidden="true"], [hidden], .sr-only, .leaflet-control-attribution, .leaflet-marker-icon')) continue
      const r = el.getBoundingClientRect()
      if (r.width === 0 || r.height === 0) continue
      const estilo = getComputedStyle(el)
      if (estilo.visibility === 'hidden' || estilo.display === 'none') continue
      // link dentro de uma frase (WCAG 2.5.8, exceção "inline")
      if (el.tagName === 'A' && estilo.display === 'inline' && el.parentElement?.closest('p, li')) continue
      if (r.height < min || r.width < min) {
        const nome = (el.getAttribute('aria-label') || el.textContent || el.tagName).trim().replace(/\s+/g, ' ').slice(0, 50)
        fora.push(`${el.tagName.toLowerCase()} "${nome}" ${Math.round(r.width)}×${Math.round(r.height)}`)
      }
    }
    return fora
  }, minimo)
}

/**
 * Todo StatusBadge e CompatBadge visível (marcados com data-selo) tem ícone (svg) e texto legível.
 * Devolve quantos selos conferiu.
 */
async function conferirSelos(page) {
  const selos = await page.locator('[data-selo]').filter({ visible: true }).evaluateAll((els) =>
    els.map((el) => ({
      tipo: el.dataset.selo,
      icone: Boolean(el.querySelector(':scope > svg')),
      texto: el.innerText.trim(),
    })),
  )
  for (const selo of selos) {
    expect(selo.icone, `selo de ${selo.tipo} "${selo.texto}" com ícone`).toBe(true)
    expect(selo.texto, `selo de ${selo.tipo} com texto`).toMatch(/\p{L}{3,}/u)
  }
  return selos.length
}

for (const disp of DISPOSITIVOS) {
  test.describe(`auditoria no ${disp.nome}`, () => {
    for (const tela of TELAS) {
      test(`${tela.nome}: captura, axe, selos${disp.nome === 'celular' ? ', alvos de 44px e sem rolagem horizontal' : ''}`, async ({ page }) => {
        const erros = coletarErros(page)
        await abrir(page, tela, disp.viewport)
        await page.evaluate(() => document.fonts.ready)

        await capturar(page, `e10-${tela.nome}-${disp.nome}`, { viewport: disp.viewport })

        // axe: nada sério nem crítico
        const { violations } = await new AxeBuilder({ page }).analyze()
        const graves = violations.filter((v) => ['serious', 'critical'].includes(v.impact))
        expect(graves.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(' ')).join(', ')}`)).toEqual([])

        // selos de situação e de compatibilidade: sempre ícone + texto
        const selos = await conferirSelos(page)
        if (tela.selos) expect(selos, 'a tela mostra selos').toBeGreaterThan(0)

        if (disp.nome === 'celular') {
          const sobra = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)
          expect(sobra, 'sem rolagem horizontal').toBeLessThanOrEqual(0)
          expect(await alvosPequenos(page, 44)).toEqual([])
        } else {
          expect(await alvosPequenos(page, 40)).toEqual([])
        }

        expect(erros).toEqual([])
      })
    }
  })
}

test('a fonte Hind está aplicada nos títulos e no texto', async ({ page }) => {
  await entrarComo(page, 'bruno', '/')
  test.skip(!(await hindDisponivel(page)), 'sem rede para o Google Fonts')
  const familias = await page.evaluate(() =>
    ['h1', 'h2', 'p', 'button'].map((s) => getComputedStyle(document.querySelector(s)).fontFamily),
  )
  for (const f of familias) expect(f).toMatch(/^"?Hind"?/)
})

test('chip de área sai no tamanho da escala (small, 13px) em todas as telas', async ({ page }) => {
  await entrarComo(page, 'bruno', '/')
  for (const rota of ['/', '/area', '/vagas/v01']) {
    await page.goto(rota)
    const chip = page.locator('span[data-area]').filter({ visible: true }).first()
    await expect(chip).toBeVisible()
    const { fonte, altura } = await chip.evaluate((el) => ({
      fonte: parseFloat(getComputedStyle(el).fontSize),
      altura: el.getBoundingClientRect().height,
    }))
    expect(fonte, `fonte do chip em ${rota}`).toBe(13)
    expect(altura, `altura do chip em ${rota}`).toBeLessThan(32)
  }
})

test('teclado: link para pular ao conteúdo, foco visível e ordem lógica', async ({ page }) => {
  await entrarComo(page, 'bruno', '/')
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible()

  // o primeiro Tab mostra o link "Pular para o conteúdo"
  await page.keyboard.press('Tab')
  const pular = page.getByRole('link', { name: 'Pular para o conteúdo' })
  await expect(pular).toBeFocused()
  await expect(pular).toBeInViewport()
  await page.keyboard.press('Enter')
  await expect(page.locator('main#conteudo')).toBeFocused()

  // depois do conteúdo principal, o próximo Tab cai num elemento de dentro do <main>
  await page.keyboard.press('Tab')
  expect(await page.evaluate(() => Boolean(document.activeElement.closest('main')))).toBe(true)

  // ordem lógica: barra lateral (marca → Início … Perfil) antes do cabeçalho e do conteúdo
  await page.goto('/')
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
  const ordem = []
  for (let i = 0; i < 12; i++) {
    await page.keyboard.press('Tab')
    ordem.push(
      await page.evaluate(() => {
        const el = document.activeElement
        const regiao = el.closest('main') ? 'main' : el.closest('header') ? 'header' : el.closest('aside, nav') ? 'nav' : 'outro'
        const r = el.getBoundingClientRect()
        // foco visível: anel (box-shadow) ou contorno
        const estilo = getComputedStyle(el)
        const anel = estilo.boxShadow !== 'none' || (estilo.outlineStyle !== 'none' && parseFloat(estilo.outlineWidth) > 0)
        return { regiao, texto: (el.getAttribute('aria-label') || el.textContent).trim().slice(0, 30), anel, visivel: r.width > 0 }
      }),
    )
  }
  const regioes = ordem.map((o) => o.regiao).filter((r) => r !== 'outro')
  const primeiroMain = regioes.indexOf('main')
  expect(primeiroMain, 'o conteúdo vem depois da navegação').toBeGreaterThan(0)
  expect(regioes.slice(primeiroMain).every((r) => r === 'main'), `ordem: ${regioes.join(' → ')}`).toBe(true)
  const semAnel = ordem.filter((o) => o.visivel && !o.anel && o.regiao !== 'outro').map((o) => o.texto)
  expect(semAnel, 'elementos sem foco visível').toEqual([])
})

test('estados vazios: sem vagas salvas, filtros sem resultado e página inexistente', async ({ page }) => {
  const erros = coletarErros(page)
  await resetarDados(page)
  await entrarComo(page, 'bruno', '/')
  await page.evaluate(() => {
    const { alunos, sessao } = window.degrauStore.getState()
    window.degrauStore.setState({ alunos: { ...alunos, [sessao.alunoId]: { ...alunos[sessao.alunoId], vagasSalvas: [] } } })
  })
  await expect(page.getByText('Nenhuma vaga salva ainda')).toBeVisible()

  // página inexistente: aviso dentro do layout com caminho de volta
  await page.goto('/nao-existe/de-jeito-nenhum')
  await expect(page.getByRole('heading', { name: 'Página não encontrada' })).toBeVisible()
  await expect(page.getByRole('navigation').first()).toBeVisible()
  await page.getByRole('link', { name: 'Voltar ao Início' }).click()
  await expect(page).toHaveURL(/\/$/)

  // filtros sem resultado: segurança a 2 km de Lagoa Nova, com ação para ampliar
  await page.goto('/vagas')
  await page.getByLabel('Área').selectOption('seguranca')
  await page.getByLabel('Distância').selectOption('2')
  await expect(page.getByText('Nenhuma vaga neste raio')).toBeVisible()
  await expect(page.getByRole('button', { name: 'Ampliar para 10 km' })).toBeVisible()
  await capturar(page, 'e10-vazio-filtros-celular', { viewport: CELULAR })
  expect(erros).toEqual([])
})

/** Gavetas, painéis, diálogos e resumos abertos no celular: alvos de 44px, selos e axe também neles. */
const SOBREPOSICOES = [
  {
    nome: 'gaveta',
    rota: '/',
    abrir: async (page) => {
      await page.getByRole('button', { name: 'Abrir menu' }).click()
      await expect(page.getByRole('dialog', { name: 'Menu' }).getByRole('link', { name: 'Trilha' })).toBeVisible()
    },
  },
  {
    nome: 'painel-disciplina',
    rota: '/trilha',
    abrir: async (page) => {
      await page.locator('[data-vista-lista] button').filter({ hasText: 'IMD0412' }).first().click()
      await expect(page.getByRole('dialog').getByRole('heading', { name: 'Introdução ao Teste de Software' })).toBeVisible()
    },
  },
  {
    nome: 'trocar-perfil',
    rota: '/perfil',
    abrir: async (page) => {
      await page.getByRole('button', { name: 'Trocar perfil' }).click()
      await expect(page.getByRole('dialog', { name: 'Trocar perfil' })).toBeVisible()
    },
  },
  {
    nome: 'resumo-lista',
    rota: '/vagas',
    abrir: async (page) => {
      await page.getByRole('list', { name: 'Lista de vagas' }).locator('[data-vaga="v03"]').click()
      await expect(page.locator('[data-resumo-lista="v03"]')).toBeVisible()
    },
  },
  {
    nome: 'resumo-mapa',
    rota: '/vagas',
    abrir: async (page) => {
      await page.getByRole('tab', { name: 'Mapa' }).click()
      await page.locator('[data-vaga-pin="v03"]').click()
      await expect(page.locator('.leaflet-popup')).toContainText('Pessoa Desenvolvedora Júnior Full Stack')
    },
  },
]

test.describe('auditoria no celular com sobreposições abertas', () => {
  for (const s of SOBREPOSICOES) {
    test(`${s.nome}: captura, axe, selos e alvos de 44px`, async ({ page }) => {
      const erros = coletarErros(page)
      await page.setViewportSize(CELULAR)
      await resetarDados(page)
      await entrarComo(page, 'bruno', s.rota)
      await s.abrir(page)
      await page.waitForTimeout(300) // fim da animação de abertura
      await capturar(page, `e10-${s.nome}-celular`, { fullPage: false })

      const { violations } = await new AxeBuilder({ page }).analyze()
      const graves = violations.filter((v) => ['serious', 'critical'].includes(v.impact))
      expect(graves.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(' ')).join(', ')}`)).toEqual([])
      await conferirSelos(page)
      expect(await alvosPequenos(page, 44)).toEqual([])
      expect(erros).toEqual([])
    })
  }
})

// dev serve o .jsx da trilha; a build, o Trilha-*.js
const CHUNK_TRILHA = /\/pages\/trilha\/Trilha\.jsx|\/assets\/Trilha-[^/]*\.js/

test('falha ao carregar uma página mostra aviso com "Recarregar" dentro do layout', async ({ page }) => {
  await entrarComo(page, 'bruno', '/')
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
  // simula um pedaço do app que não chega (rede caiu ou nova versão publicada)
  await page.route(CHUNK_TRILHA, (rota) => rota.abort())
  await page.getByRole('navigation', { name: 'Principal' }).getByRole('link', { name: 'Trilha' }).click()
  const alerta = page.getByRole('alert').filter({ hasText: 'Não foi possível carregar esta página' })
  await expect(alerta).toBeVisible()
  await expect(page.getByRole('navigation', { name: 'Principal' })).toBeVisible()
  await capturar(page, 'e10-erro-carregamento', { viewport: DESKTOP, fullPage: false })

  await page.unroute(CHUNK_TRILHA)
  await alerta.getByRole('button', { name: 'Recarregar' }).click()
  await expect(page).toHaveURL(/\/trilha$/)
  await expect(page.getByText('Próximo passo').first()).toBeVisible()
})
