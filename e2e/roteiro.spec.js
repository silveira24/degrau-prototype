// Roteiro de demonstração (E10), de ponta a ponta, exatamente como em docs/Roteiro de demonstração.md.
// Roda contra a build de produção com `npm run test:roteiro` (playwright.roteiro.config.js).
// Só usa a interface: nenhum atalho pela store, para provar que a demonstração funciona clicando.
import { test, expect } from '@playwright/test'
import { DESKTOP, capturar, coletarErros } from './helpers'

// PNG 1×1: os tiles do OpenStreetMap são interceptados para o roteiro não depender de rede.
const TILE_VAZIO = Buffer.from(
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8/5+hHgAHggJ/PchI7wAAAABJRU5ErkJggg==',
  'base64',
)

test.use({ viewport: DESKTOP })
test.setTimeout(120_000)

const nav = (page) => page.getByRole('navigation', { name: 'Principal' })

async function trocarPerfil(page, nome) {
  await page.getByRole('button', { name: 'Trocar perfil' }).click()
  const dialogo = page.getByRole('dialog', { name: 'Trocar perfil' })
  await dialogo.getByRole('button', { name: new RegExp(nome) }).click()
  await expect(dialogo).toBeHidden()
  await expect(page.getByTestId('perfil-ativo')).toContainText(nome)
}

test('roteiro de demonstração: Ana, Bruno e Carla', async ({ page }) => {
  await page.route(/tile\.openstreetmap\.org/, (rota) => rota.fulfill({ status: 200, contentType: 'image/png', body: TILE_VAZIO }))
  const erros = coletarErros(page)

  await test.step('0. Preparação: restaurar os dados de demonstração', async () => {
    await page.goto('/login')
    await page.getByRole('button', { name: 'Restaurar dados de demonstração' }).click()
    await page.getByRole('dialog').getByRole('button', { name: 'Restaurar dados' }).click()
    await expect(page.getByRole('status').filter({ hasText: 'Dados restaurados' })).toBeVisible()
  })

  await test.step('1. Abertura: a entrada institucional é encenada', async () => {
    await expect(page.getByRole('heading', { level: 1, name: 'Entrar no Degrau' })).toBeVisible()
    await page.getByRole('button', { name: 'Entrar com conta institucional' }).click()
    await expect(page.getByText('Procurando seu vínculo com o BTI')).toBeVisible()
    await expect(page.getByRole('heading', { name: 'Entrar como…' })).toBeVisible()
    await capturar(page, 'roteiro-1-entrada', { fullPage: false })
  })

  await test.step('2. Ana escolhe a área', async () => {
    await page.getByRole('button', { name: /Ana Beatriz Souza Lima/ }).click()
    await expect(page).toHaveURL(/\/area$/)
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible()

    const web = page.locator('[data-area-card="web"]')
    await web.getByRole('button', { name: 'Ver disciplinas' }).click()
    await expect(page.locator('#disciplinas-da-area')).toContainText('Estrutura de Dados Básicas I')
    await capturar(page, 'roteiro-2-area', { fullPage: false })

    await web.getByRole('button', { name: 'Selecionar' }).click()
    await expect(page).toHaveURL(/\/trilha$/)
    await expect(page.getByRole('heading', { level: 1, name: 'Desenvolvimento Web' })).toBeVisible()
    await expect(page.getByText('Próximo passo').first()).toBeVisible()
  })

  await test.step('3. Bruno: Início, trilha e próximo passo', async () => {
    await trocarPerfil(page, 'Bruno Henrique Carvalho')
    await nav(page).getByRole('link', { name: 'Início' }).click()
    await expect(page.getByRole('heading', { level: 1, name: 'Olá, Bruno Henrique' })).toBeVisible()
    await expect(page.getByRole('progressbar').first()).toHaveAttribute('aria-valuenow', '55')
    await expect(page.locator('main [data-proximo]').first()).toContainText('IMD0423')
    await capturar(page, 'roteiro-3-inicio-bruno', { fullPage: false })

    await page.getByRole('link', { name: 'Ver etapa 3 na trilha' }).click()
    await expect(page).toHaveURL(/\/trilha\?etapa=web-3/)
    await expect(page.locator('[data-vista-grafo] [data-etapa="web-3"]')).toHaveAttribute('data-destacada', 'true')

    await page.locator('[data-vista-grafo] [data-disciplina="IMD0423"]').click()
    const painel = page.getByRole('dialog')
    await expect(painel.getByRole('heading', { name: 'Design de Software I' })).toBeVisible()
    await capturar(page, 'roteiro-3-trilha-bruno', { fullPage: false })
    await page.keyboard.press('Escape')
    await expect(painel).toBeHidden()
  })

  await test.step('4. Bruno: mapa de vagas e uma vaga parcial', async () => {
    await nav(page).getByRole('link', { name: 'Vagas' }).click()
    await expect(page).toHaveURL(/\/vagas$/)
    await expect(page.getByTestId('contagem-vagas')).toContainText('6 vagas')

    const pin = page.locator('[data-vaga-pin="v03"]')
    await pin.click()
    const popup = page.locator('.leaflet-popup')
    await expect(popup).toContainText('Pessoa Desenvolvedora Júnior Full Stack')
    await expect(popup.locator('[data-compatibilidade="parcial"]')).toBeVisible()
    await capturar(page, 'roteiro-4-mapa-bruno', { fullPage: false })

    await popup.getByRole('link', { name: /Ver detalhes/ }).click()
    await expect(page).toHaveURL(/\/vagas\/v03$/)
    await expect(page.getByTestId('compatibilidade')).toContainText('60%')
    await expect(page.getByTestId('atende')).toHaveText('Você atende 3 de 5 requisitos')
    await capturar(page, 'roteiro-4-vaga-parcial', { fullPage: false })
  })

  await test.step('5. Bruno: segue o que falta até a etapa da trilha', async () => {
    const testes = page.locator('[data-requisito="Testes automatizados"]')
    await expect(testes).toHaveAttribute('data-situacao', 'falta')
    await testes.getByRole('link', { name: /Ver na trilha: etapa 5/ }).click()
    await expect(page).toHaveURL(/\/trilha\?etapa=web-5&disciplina=IMD0412$/)
    await expect(page.locator('[data-vista-grafo] [data-etapa="web-5"]')).toHaveAttribute('data-destacada', 'true')
    const painel = page.getByRole('dialog')
    await expect(painel.getByRole('heading', { name: 'Introdução ao Teste de Software' })).toBeVisible()
    await expect(painel.locator('[data-o-que-falta]')).toContainText('O que falta para cursar')
    await capturar(page, 'roteiro-5-o-que-falta', { fullPage: false })
    await page.keyboard.press('Escape')
    await expect(painel).toBeHidden()
  })

  await test.step('6. Carla: vagas de alta compatibilidade', async () => {
    await trocarPerfil(page, 'Carla Menezes Duarte')
    await nav(page).getByRole('link', { name: 'Início' }).click()
    await expect(page.getByRole('heading', { level: 1, name: 'Olá, Carla Menezes' })).toBeVisible()
    await expect(page.getByRole('progressbar').first()).toHaveAttribute('aria-valuenow', '91')

    await nav(page).getByRole('link', { name: 'Vagas' }).click()
    const lista = page.getByRole('list', { name: 'Lista de vagas' })
    const primeira = lista.locator('[data-vaga]').first()
    await expect(primeira.locator('[data-compatibilidade]')).toHaveAttribute('data-compatibilidade', 'alta')
    await expect(lista.locator('[data-vaga] [data-compatibilidade="alta"]')).toHaveCount(3)
    await capturar(page, 'roteiro-6-vagas-carla', { fullPage: false })

    await primeira.click()
    await page.locator('[data-resumo-lista]').getByRole('link', { name: /Ver detalhes/ }).click()
    await expect(page).toHaveURL(/\/vagas\/v\d+$/)
    await expect(page.getByTestId('compatibilidade')).toHaveAttribute('data-nivel', 'alta')
    await capturar(page, 'roteiro-6-vaga-carla', { fullPage: false })
  })

  expect(erros).toEqual([])
})
