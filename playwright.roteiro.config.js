import { defineConfig, devices } from '@playwright/test'

// Roteiro de demonstração contra a build de produção (npm run test:roteiro).
// Faz `npm run build` e serve dist/ com `vite preview` na porta ROTEIRO_PORT (padrão 4183, fora da 4173 do preview manual).
const PORT = Number(process.env.ROTEIRO_PORT || 4183)
const baseURL = `http://localhost:${PORT}`

export default defineConfig({
  testDir: 'e2e',
  testMatch: 'roteiro.spec.js',
  forbidOnly: !!process.env.CI,
  retries: 0,
  reporter: [['list']],
  use: {
    baseURL,
    locale: 'pt-BR',
    timezoneId: 'America/Fortaleza',
    trace: 'retain-on-failure',
  },
  projects: [
    {
      name: 'producao',
      use: { ...devices['Desktop Chrome'], viewport: { width: 1440, height: 900 } },
    },
  ],
  webServer: {
    command: `npm run build && npm run preview -- --port ${PORT} --strictPort`,
    url: baseURL,
    reuseExistingServer: false,
    timeout: 120_000,
  },
})
