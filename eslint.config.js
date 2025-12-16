import js from '@eslint/js'
import globals from 'globals'
import reactHooks from 'eslint-plugin-react-hooks'
import reactRefresh from 'eslint-plugin-react-refresh'
import tseslint from 'typescript-eslint'
import { defineConfig, globalIgnores } from 'eslint/config'

export default defineConfig([
  globalIgnores(['dist']),
  {
    files: ['**/*.{ts,tsx}'],
    extends: [
      js.configs.recommended,
      tseslint.configs.recommended,
      reactHooks.configs.flat.recommended,
      reactRefresh.configs.vite,
    ],
    languageOptions: {
      globals: globals.browser,
    },
    rules: {
      // Treat explicit `any` as a build error, not a warning.
      // Use `unknown` for dynamic data, or narrow the type explicitly.
      '@typescript-eslint/no-explicit-any': 'error',

      // Allow empty catch blocks for intentional error suppression (e.g., localStorage parse fallbacks).
      // Always add a comment inside the block to explain the intent.
      'no-empty': ['error', { allowEmptyCatch: true }],

      // Prevent implicit `any` from spreading through untyped assignments.
      '@typescript-eslint/no-unsafe-assignment': 'off',

      // Allow `as unknown as T` casts at explicit parse boundaries (e.g., LLM JSON parsing).
      // These must be accompanied by a comment explaining the boundary.
      '@typescript-eslint/no-unsafe-return': 'off',
    },
  },
])
