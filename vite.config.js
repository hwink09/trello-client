import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'
import { fileURLToPath } from 'node:url'
import { env } from 'node:process'
import svgr from 'vite-plugin-svgr'

export default defineConfig(({ mode, isPreview }) => {
  if (!isPreview && env.VITEST !== 'true') {
    const envDir = fileURLToPath(new URL('.', import.meta.url))
    const { VITE_API_URL } = loadEnv(mode, envDir, 'VITE_API_URL')

    if (!VITE_API_URL?.trim()) {
      throw new Error('VITE_API_URL is required. See .env.example and the README for setup.')
    }
  }

  return {
    plugins: [react(), svgr()],
    resolve: {
      alias: { '~': fileURLToPath(new URL('./src', import.meta.url)) },
    },
    test: {
      include: ['tests/**/*.test.js'],
      env: { VITE_API_URL: 'http://localhost:8017' },
      coverage: { include: ['src/**/*.{js,jsx}'] },
    },
  }
})
