import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

const raiz = path.dirname(fileURLToPath(import.meta.url))

export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: {
      '@': path.resolve(raiz, 'src'),
    },
  },
  server: {
    port: 5173,
  },
  test: {
    include: ['src/**/*.test.js'],
    exclude: ['**/node_modules/**', '.claude/**', 'e2e/**', 'dist/**'],
    environment: 'node',
  },
})
