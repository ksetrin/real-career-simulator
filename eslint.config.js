import js from '@eslint/js'
import globals from 'globals'
import reactHooks from 'eslint-plugin-react-hooks'
import reactRefresh from 'eslint-plugin-react-refresh'
import tseslint from 'typescript-eslint'
import { defineConfig, globalIgnores } from 'eslint/config'

export default defineConfig([
  globalIgnores(['dist', '.claude/']),
  {
    files: ['**/*.{ts,tsx}'],
    extends: [
      js.configs.recommended,
      ...tseslint.configs.recommended,
      reactHooks.configs.flat.recommended,
      reactRefresh.configs.vite,
    ],
    languageOptions: {
      globals: globals.browser,
      parserOptions: {
        project: ['./tsconfig.app.json', './tsconfig.node.json'],
        tsconfigRootDir: import.meta.dirname,
      },
    },
    rules: {
      // Treat explicit `any` as a build error, not a warning.
      // Use `unknown` for dynamic data, or narrow the type explicitly.
      '@typescript-eslint/no-explicit-any': 'error',

      // Every catch block must have a handling or comment explaining intentional suppression.
      'no-empty': 'error',

      // Prevent implicit `any` from spreading through untyped assignments.
      '@typescript-eslint/no-unsafe-assignment': 'error',

      // Prevent unsafe type returns that escape typings.
      '@typescript-eslint/no-unsafe-return': 'error',
    },
  },
  {
    files: ['src/shared/**/*'],
    rules: {
      'no-restricted-imports': [
        'error',
        {
          patterns: [
            {
              group: ['**/entities/**', '**/features/**', '**/widgets/**', '**/pages/**', '**/app/**'],
              message: 'Shared layer must not import from higher layers (entities, features, widgets, pages, app).'
            }
          ]
        }
      ]
    }
  },
  {
    files: ['src/entities/**/*'],
    rules: {
      'no-restricted-imports': [
        'error',
        {
          patterns: [
            {
              group: ['**/features/**', '**/widgets/**', '**/pages/**', '**/app/**'],
              message: 'Entities layer must not import from higher layers (features, widgets, pages, app).'
            }
          ]
        }
      ]
    }
  },
  {
    files: ['src/features/**/*'],
    rules: {
      'no-restricted-imports': [
        'error',
        {
          patterns: [
            {
              group: ['**/widgets/**', '**/pages/**', '**/app/**'],
              message: 'Features layer must not import from higher layers (widgets, pages, app).'
            }
          ]
        }
      ]
    }
  },
  {
    files: ['src/widgets/**/*'],
    rules: {
      'no-restricted-imports': [
        'error',
        {
          patterns: [
            {
              group: ['**/pages/**', '**/app/**'],
              message: 'Widgets layer must not import from higher layers (pages, app).'
            }
          ]
        }
      ]
    }
  },
  {
    files: ['src/pages/**/*'],
    rules: {
      'no-restricted-imports': [
        'error',
        {
          patterns: [
            {
              group: ['**/app/**'],
              message: 'Pages layer must not import from app layer.'
            }
          ]
        }
      ]
    }
  },
])
