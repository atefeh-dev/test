import pluginVue from 'eslint-plugin-vue'
import skipFormatting from '@vue/eslint-config-prettier/skip-formatting'
import { defineConfigWithVueTs, vueTsConfigs } from '@vue/eslint-config-typescript'
import { globalIgnores } from 'eslint/config'

type Pattern = { group: string[]; message: string }

const restrict = (
  ...patterns: Pattern[]
): { 'no-restricted-imports': ['error', { patterns: Pattern[] }] } => ({
  'no-restricted-imports': ['error', { patterns }],
})

const uiPublicApi = {
  group: ['@/ui/*', '!@/ui/styles/**'],
  message: "Import from '@/ui' (its public API).",
}
const noProducts = {
  group: ['@/products/*', '@product/*'],
  message: 'Only the entry file may reach a product.',
}
const noModules = {
  group: ['@/modules', '@/modules/*'],
  message: 'This layer cannot depend on modules.',
}
const noApp = { group: ['@/app', '@/app/*'], message: 'This layer cannot depend on the app shell.' }

export default defineConfigWithVueTs(
  globalIgnores(['**/dist/**', '**/coverage/**']),
  pluginVue.configs['flat/essential'],
  vueTsConfigs.recommended,
  skipFormatting,
  {
    rules: {
      'vue/multi-word-component-names': 'off',
      '@typescript-eslint/consistent-type-imports': 'error',
    },
  },
  {
    files: ['src/ui/**/*.{ts,vue}'],
    rules: restrict(
      { group: ['@/*', '@product/*'], message: 'src/ui is isolated: use relative imports only.' },
      {
        group: ['pinia', 'vue-router', 'vue-i18n', 'axios', 'js-cookie'],
        message: 'src/ui may only depend on vue and @phosphor-icons/vue.',
      },
    ),
  },
  {
    files: ['src/core/**/*.{ts,vue}'],
    ignores: ['src/core/**/*.test.ts'],
    rules: restrict(noModules, noApp, noProducts, uiPublicApi),
  },
  {
    files: ['src/modules/**/*.{ts,vue}'],
    ignores: ['src/modules/**/*.test.ts'],
    rules: restrict(
      {
        group: ['@/modules/*/*'],
        message: 'Use another module only through its index; use relative imports inside a module.',
      },
      noApp,
      noProducts,
      uiPublicApi,
    ),
  },
  {
    files: ['src/app/**/*.{ts,vue}'],
    ignores: ['src/app/**/*.test.ts'],
    rules: restrict(noModules, noProducts, uiPublicApi),
  },
  {
    files: ['src/dev/**/*.{ts,vue}'],
    rules: restrict(noModules, noApp, noProducts, uiPublicApi),
  },
  {
    files: ['src/products/**/*.ts'],
    ignores: ['src/products/**/*.test.ts'],
    rules: restrict(
      { group: ['@/modules/*/*'], message: 'Use modules only through their index.' },
      noApp,
      uiPublicApi,
    ),
  },
)
