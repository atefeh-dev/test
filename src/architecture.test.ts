import { posix } from 'node:path'
import { describe, expect, it } from 'vitest'
import { resolveModules, type ModuleDefinition } from '@/core/module'

const LAYERS = ['ui', 'core', 'modules', 'app', 'dev', 'products'] as const
type Layer = (typeof LAYERS)[number] | 'entry'

const ALLOWED: Record<Layer, Layer[]> = {
  ui: [],
  core: ['ui'],
  modules: ['core', 'ui'],
  app: ['core', 'ui', 'dev'],
  dev: ['core', 'ui'],
  products: ['core', 'ui', 'modules'],
  entry: ['app', 'core', 'ui'],
}

const sources = import.meta.glob<string>(
  ['/src/**/*.{ts,vue}', '!/src/**/*.test.ts', '!/src/test/**'],
  { query: '?raw', import: 'default', eager: true },
)

const factories = import.meta.glob<{ default: () => ModuleDefinition }>('/src/modules/*/index.ts', {
  eager: true,
})

const definitions = Object.fromEntries(
  Object.entries(factories).map(([path, module]) => [path.split('/')[3]!, module.default()]),
)

// What src/ui may import besides its own files: Vue, and the icon set that UiIcon wraps.
const UI_PACKAGES = ['vue', '@phosphor-icons/vue']
const ICON_GATEWAY = '/src/ui/components/UiIcon/icons.ts'

const IMPORT = /(?:\bfrom\s*|\bimport\s*\(?\s*)['"]([^'"]+)['"]/g

const layerOf = (path: string): Layer => {
  const segment = path.split('/')[2] as Layer
  return LAYERS.includes(segment as (typeof LAYERS)[number]) ? segment : 'entry'
}

const scopeOf = (path: string) => path.split('/')[3]

const importsOf = (code: string) => [...code.matchAll(IMPORT)].map((match) => match[1]!)

function violations(files: Record<string, string> = sources): string[] {
  const found: string[] = []

  for (const [file, code] of Object.entries(files)) {
    const from = layerOf(file)

    for (const spec of importsOf(code)) {
      const report = (reason: string) => found.push(`${file} imports "${spec}": ${reason}`)

      if (spec.startsWith('@product')) {
        if (file !== '/src/main.ts') report('only the entry file may reach a product')
        continue
      }

      let target: string | null = null
      if (spec.startsWith('@/')) target = `/src/${spec.slice(2)}`
      else if (spec.startsWith('.')) target = posix.join(posix.dirname(file), spec)

      if (!target) {
        const pkg = spec.startsWith('@')
          ? spec.split('/').slice(0, 2).join('/')
          : spec.split('/')[0]!
        if (from === 'ui' && !UI_PACKAGES.includes(pkg))
          report(`src/ui may only depend on ${UI_PACKAGES.join(' and ')}`)
        else if (pkg === '@phosphor-icons/vue' && file !== ICON_GATEWAY)
          report('icons come through UiIcon: only its icons.ts imports the icon set')
        continue
      }

      const to = layerOf(target)

      // Within a layer an alias is fine, but src/ui must stay extractable: relative paths only.
      if (from === 'ui' && spec.startsWith('@/')) {
        report('src/ui is isolated: use relative imports only')
        continue
      }

      if (spec.startsWith('.') && to !== from) report('cross-layer imports must use the "@/" alias')

      if (to === from) {
        if (from === 'modules' && scopeOf(target) !== scopeOf(file)) {
          const other = scopeOf(target)!
          const isIndex = spec === `@/modules/${other}`
          const declared = definitions[scopeOf(file)!]?.requires?.includes(other)

          if (!isIndex) report(`use "@/modules/${other}" (its index) to reach another module`)
          else if (!declared) report(`module "${other}" is not listed in requires`)
        }
        if (from === 'products' && scopeOf(target) !== scopeOf(file))
          report('products are isolated')
        continue
      }

      if (!ALLOWED[from].includes(to)) {
        report(`${from} cannot depend on ${to}`)
        continue
      }

      if (to === 'ui' && spec !== '@/ui' && !spec.startsWith('@/ui/styles/')) {
        report("import from '@/ui' (its public API)")
      }
      if (to === 'modules' && spec !== `@/modules/${scopeOf(target)}`) {
        report('modules are reached only through their index')
      }
    }
  }

  return found
}

describe('architecture', () => {
  it('respects the layer and module boundaries', () => {
    expect(violations()).toEqual([])
  })

  it('keeps src/ui on relative imports, even to itself', () => {
    const files = {
      '/src/ui/components/UiA/UiA.vue':
        "import { UiIcon } from '@/ui'\nimport { UiB } from '../UiB'",
      '/src/app/shell/Shell.vue': "import { UiIcon } from '@/ui'",
    }

    expect(violations(files)).toEqual([
      '/src/ui/components/UiA/UiA.vue imports "@/ui": src/ui is isolated: use relative imports only',
    ])
  })

  it('keeps import.meta.glob out of everything but the dev tools', () => {
    const offenders = Object.entries(sources)
      .filter(([file, code]) => !file.startsWith('/src/dev/') && code.includes('import.meta.glob'))
      .map(([file]) => file)

    expect(offenders).toEqual([])
  })

  it('keeps modules from branching on the product id', () => {
    const offenders = Object.entries(sources)
      .filter(
        ([file, code]) =>
          file.startsWith('/src/modules/') && /product\.id|product\?\.id/.test(code),
      )
      .map(([file]) => file)

    expect(offenders).toEqual([])
  })

  it('gives every module an index that exposes a definition named after its folder', () => {
    expect(Object.keys(definitions).length).toBeGreaterThan(0)

    for (const [folder, definition] of Object.entries(definitions)) {
      expect(definition.id).toBe(folder)
    }
  })

  it('has an acyclic module graph whose requirements all exist', () => {
    expect(() => resolveModules(Object.values(definitions))).not.toThrow()
  })
})
