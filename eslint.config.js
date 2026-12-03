import react from '@eslint-react/eslint-plugin'
import js from '@eslint/js'
import { defineConfig, globalIgnores } from 'eslint/config'
import reactHooks from 'eslint-plugin-react-hooks'
import { reactRefresh } from 'eslint-plugin-react-refresh'
import globals from 'globals'

export default defineConfig(
  globalIgnores(['dist/', 'dist-ssr/', '.vercel/', 'coverage/', '.vitest-attachments/']),
  js.configs.recommended,
  {
    linterOptions: { reportUnusedDisableDirectives: 'error' },
    rules: { 'no-console': 'error' },
  },
  {
    files: ['src/**/*.{js,jsx}'],
    extends: [
      react.configs.recommended,
      reactHooks.configs.flat.recommended,
      reactRefresh.configs.vite(),
    ],
    languageOptions: {
      globals: globals.browser,
      parserOptions: { ecmaFeatures: { jsx: true } },
    },
  },
  {
    files: ['*.config.js', 'tests/**/*.test.js'],
    languageOptions: { globals: globals.nodeBuiltin },
  },
)
