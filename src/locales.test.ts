import { describe, expect, it } from 'vitest'
import type { Messages, ModuleDefinition } from '@/core/module'
import coreEn from '@/core/locales/en.json'
import coreFa from '@/core/locales/fa.json'

const factories = import.meta.glob<{ default: () => ModuleDefinition }>('/src/modules/*/index.ts', {
  eager: true,
})

const flatten = (value: unknown, prefix = ''): string[] =>
  value && typeof value === 'object'
    ? Object.entries(value).flatMap(([key, inner]) => flatten(inner, `${prefix}${key}.`))
    : [prefix.slice(0, -1)]

const scopes: Array<[string, Messages | undefined, Messages | undefined]> = [
  ['core', coreEn, coreFa],
  ...Object.entries(factories).flatMap(
    ([path, module]): Array<[string, Messages | undefined, Messages | undefined]> => {
      const { locales } = module.default()
      return locales ? [[path.split('/')[3]!, locales.en, locales.fa]] : []
    },
  ),
]

describe.each(scopes)('%s locale files', (_scope, en, fa) => {
  it('define the same keys in every language', () => {
    expect(en).toBeDefined()
    expect(fa).toBeDefined()
    expect(flatten(en).sort()).toEqual(flatten(fa).sort())
  })
})
