import { describe, expect, it } from 'vitest'
import { shellModule } from '@/app/shell'
import { buildRoutes, resolveModules, type ProductDefinition } from '@/core/module'

const manifests = import.meta.glob<{ default: ProductDefinition }>('/src/products/*/product.ts', {
  eager: true,
})

describe.each(Object.entries(manifests))('product %s', (path, { default: product }) => {
  it('is named after its folder', () => {
    expect(product.id).toBe(path.split('/')[3])
  })

  it('lists every module it needs and forms a valid route tree', () => {
    const modules = resolveModules([shellModule, ...product.modules])

    expect(modules.map((module) => module.id)).toContain('shell')
    expect(buildRoutes(modules).length).toBeGreaterThan(0)
  })
})
