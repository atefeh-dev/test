import { describe, expect, it } from 'vitest'
import { ModuleGraphError } from './errors'
import { createNavigation } from './navigation'
import { resolveModules } from './resolve'
import { buildRoutes } from './routes'
import type { ModuleDefinition } from './types'

const view = { render: () => null }
const lazy = () => Promise.resolve({ default: view })
const mod = (id: string, rest: Partial<ModuleDefinition> = {}): ModuleDefinition => ({
  id,
  ...rest,
})

describe('resolveModules', () => {
  it('orders modules so dependencies come first', () => {
    const ordered = resolveModules([
      mod('documents', { requires: ['workspace'] }),
      mod('workspace', { requires: ['auth'] }),
      mod('auth'),
    ])

    expect(ordered.map((m) => m.id)).toEqual(['auth', 'workspace', 'documents'])
  })

  it('keeps the declared order for independent modules', () => {
    expect(resolveModules([mod('b'), mod('a')]).map((m) => m.id)).toEqual(['b', 'a'])
  })

  it('fails when a required module is not included', () => {
    expect(() => resolveModules([mod('workspace', { requires: ['auth'] })])).toThrow(
      /requires "auth"/,
    )
  })

  it('fails on circular dependencies and duplicates', () => {
    expect(() =>
      resolveModules([mod('a', { requires: ['b'] }), mod('b', { requires: ['a'] })]),
    ).toThrow(/a → b → a/)
    expect(() => resolveModules([mod('a'), mod('a')])).toThrow(ModuleGraphError)
  })
})

describe('buildRoutes', () => {
  const shell = mod('shell', {
    areas: {
      public: { path: '', flat: true },
      panel: { path: '/', component: lazy },
    },
  })

  it('nests contributions under their areas and merges area meta', () => {
    const routes = buildRoutes([
      shell,
      mod('auth', {
        areaMeta: { panel: { requiresAuth: true } },
        routes: {
          public: [{ path: '/login', component: view }],
          panel: [{ path: 'profile', component: view }],
        },
      }),
      mod('workspace', {
        areas: { workspace: { parent: 'panel', path: 'workspace/:workspace' } },
        routes: { workspace: [{ path: '', component: view }] },
      }),
    ])

    expect(routes).toHaveLength(2)
    expect(routes[0]).toMatchObject({ path: '/login' })
    expect(routes[1]).toMatchObject({ path: '/', meta: { requiresAuth: true } })
    expect(routes[1]?.children?.map((child) => child.path)).toEqual([
      'profile',
      'workspace/:workspace',
    ])
  })

  it('omits areas nobody contributes to', () => {
    expect(buildRoutes([shell])).toEqual([])
  })

  it('rejects contributions to unknown areas and duplicate areas', () => {
    expect(() => buildRoutes([shell, mod('x', { routes: { admin: [] } })])).toThrow(
      /unknown area "admin"/,
    )
    expect(() => buildRoutes([shell, mod('x', { areaMeta: { admin: {} } })])).toThrow(
      /unknown area "admin"/,
    )
    expect(() => buildRoutes([shell, mod('x', { areas: { panel: { path: '/x' } } })])).toThrow(
      /declared more than once/,
    )
    expect(() => buildRoutes([mod('x', { areas: { a: { path: 'a', parent: 'nope' } } })])).toThrow(
      /unknown parent/,
    )
  })
})

describe('createNavigation', () => {
  it('orders items, hides unavailable links and rejects duplicate ids', () => {
    const navigation = createNavigation([
      mod('a', {
        navigation: [
          {
            id: 'late',
            label: 'late',
            placement: 'main',
            icon: 'gear',
            order: 20,
            to: () => ({ path: '/late' }),
          },
          {
            id: 'early',
            label: 'early',
            placement: 'main',
            icon: 'gear',
            order: 10,
            to: () => ({ path: '/early' }),
          },
          { id: 'hidden', label: 'hidden', placement: 'main', icon: 'gear', to: () => null },
          { id: 'sign-out', label: 'out', placement: 'account', icon: 'gear', action: () => {} },
        ],
      }),
    ])

    expect(navigation.items('main').map((item) => item.id)).toEqual(['early', 'late'])
    expect(navigation.items('account').map((item) => item.id)).toEqual(['sign-out'])
    expect(() =>
      createNavigation([
        mod('a', {
          navigation: [{ id: 'x', label: 'x', placement: 'main', icon: 'gear', action: () => {} }],
        }),
        mod('b', {
          navigation: [{ id: 'x', label: 'x', placement: 'main', icon: 'gear', action: () => {} }],
        }),
      ]),
    ).toThrow(/duplicated/)
  })

  it('evaluates item providers on every read and honours visibility', () => {
    let names = ['One']
    let allowed = false
    const navigation = createNavigation([
      mod('a', {
        navigation: [
          () =>
            names.map((name) => ({
              id: `list.${name}`,
              text: name,
              placement: 'main',
              icon: 'gear' as const,
              to: () => ({ path: `/${name}` }),
            })),
          {
            id: 'gated',
            label: 'gated',
            placement: 'admin',
            icon: 'gear',
            action: () => {},
            visible: () => allowed,
          },
        ],
      }),
    ])

    expect(navigation.items('main').map((item) => item.text)).toEqual(['One'])
    names = ['One', 'Two']
    expect(navigation.items('main').map((item) => item.text)).toEqual(['One', 'Two'])
    expect(navigation.items('admin')).toEqual([])
    allowed = true
    expect(navigation.items('admin').map((item) => item.id)).toEqual(['gated'])
  })
})
