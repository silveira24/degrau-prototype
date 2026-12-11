// Helpers compartilhados pelos testes de todos os épicos.
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { expect } from '@playwright/test'

const PASTA_CAPTURAS = path.join(path.dirname(fileURLToPath(import.meta.url)), 'screenshots')

export const DESKTOP = { width: 1440, height: 900 }
export const CELULAR = { width: 390, height: 844 }

/** Espera a store (window.degrauStore) existir e estar hidratada do localStorage. */
export async function esperarStore(page) {
  await page.waitForFunction(() => {
    const store = window.degrauStore
    return Boolean(store && (!store.persist || store.persist.hasHydrated()))
  })
}

/** Volta todos os dados ao estado inicial e encerra a sessão. Abre o app se ainda não estiver aberto. */
export async function resetarDados(page) {
  if (!page.url().startsWith('http')) await page.goto('/login')
  await esperarStore(page)
  await page.evaluate(() => {
    window.degrauStore.getState().resetDemo()
    window.degrauStore.getState().sair()
  })
}

/** Entra como um aluno de exemplo ('ana' | 'bruno' | 'carla') e vai para `destino` (padrão '/'). */
export async function entrarComo(page, alunoId, destino = '/') {
  if (!page.url().startsWith('http')) await page.goto('/login')
  await esperarStore(page)
  const ok = await page.evaluate((id) => window.degrauStore.getState().entrar(id), alunoId)
  expect(ok, `aluno "${alunoId}" existe na store`).toBe(true)
  await page.goto(destino)
  await esperarStore(page)
}

/**
 * Salva uma captura em e2e/screenshots/<nome>.png.
 * opcoes: { viewport: DESKTOP | CELULAR, fullPage = true, ...opções do page.screenshot }
 */
export async function capturar(page, nome, opcoes = {}) {
  const { viewport, fullPage = true, ...resto } = opcoes
  if (viewport) await page.setViewportSize(viewport)
  await page.evaluate(() => document.fonts.ready)
  const arquivo = path.join(PASTA_CAPTURAS, `${nome.replace(/\.png$/, '')}.png`)
  await page.screenshot({ path: arquivo, fullPage, animations: 'disabled', ...resto })
  return arquivo
}

/** Hosts externos cujas falhas de rede (sem internet) não contam como erro do app. */
const HOSTS_EXTERNOS = /fonts\.googleapis\.com|fonts\.gstatic\.com|tile\.openstreetmap\.org/

/**
 * Coleta erros do console e da página; use `expect(erros).toEqual([])` no fim do teste.
 * Ignora falhas de rede das fontes do Google e dos tiles do OpenStreetMap.
 */
export function coletarErros(page) {
  const erros = []
  page.on('console', (msg) => {
    if (msg.type() !== 'error') return
    const url = msg.location()?.url ?? ''
    const texto = msg.text()
    if (HOSTS_EXTERNOS.test(url) || (HOSTS_EXTERNOS.test(texto) && /Failed to load|net::ERR/i.test(texto))) return
    erros.push(texto)
  })
  page.on('pageerror', (err) => erros.push(err.message))
  return erros
}

/** true se a fonte Hind carregou (false sem rede para o Google Fonts). */
export async function hindDisponivel(page) {
  await page.evaluate(() => document.fonts.ready)
  return page.evaluate(async () => {
    try {
      await document.fonts.load('600 16px Hind')
    } catch {
      return false
    }
    return document.fonts.check('600 16px Hind') && [...document.fonts].some((f) => f.family.replace(/"/g, '') === 'Hind' && f.status === 'loaded')
  })
}
