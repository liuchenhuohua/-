import js from '@eslint/js'
import { transformSync } from 'esbuild'
import globals from 'globals'

const typescriptProcessor = {
  meta: { name: 'local/typescript-via-esbuild', version: '1.0.0' },
  preprocess(source, filename) {
    const loader = filename.endsWith('.tsx') ? 'tsx' : 'ts'
    const { code } = transformSync(source, {
      format: 'esm',
      jsx: 'automatic',
      loader,
      sourcemap: false,
      target: 'es2022',
    })
    return [{ text: code, filename: `${filename}.js` }]
  },
  postprocess(messageGroups) {
    return messageGroups[0] ?? []
  },
}

export default [
  {
    ignores: ['dist/**', 'node_modules/**', 'playwright-report/**', 'test-results/**'],
  },
  {
    files: ['**/*.{ts,tsx}'],
    processor: typescriptProcessor,
  },
  {
    ...js.configs.recommended,
    files: ['**/*.{js,mjs,cjs}'],
    languageOptions: {
      ecmaVersion: 'latest',
      sourceType: 'module',
      globals: { ...globals.browser, ...globals.node },
    },
    rules: {
      ...js.configs.recommended.rules,
      'no-empty': ['error', { allowEmptyCatch: true }],
      'no-unused-vars': ['error', { argsIgnorePattern: '^_', varsIgnorePattern: '^_' }],
    },
  },
]
