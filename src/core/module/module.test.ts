import { ref } from 'vue'
import { describe, expect, it } from 'vitest'
import { ModuleGraphError } from './errors'
import { createIdentity } from './identity'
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

describe('navigation states', () => {
  const nav = (items: Parameters<typeof createNavigation>[0][number]['navigation']) =>
    createNavigation([mod('m', { navigation: items })])

  it('puts an item in the product section unless it says otherwise, and keeps what it says', () => {
    const [plain, start] = nav([
      { id: 'a', text: 'A', placement: 'main', icon: 'gear', order: 2 },
      {
        id: 'b',
        text: 'B',
        placement: 'main',
        icon: 'gear',
        order: 1,
        section: 'primary',
        tone: 'brand',
      },
    ]).items('main')

    expect(start).toMatchObject({ id: 'a', section: 'product' })
    expect(plain).toMatchObject({ id: 'b', section: 'primary', tone: 'brand' })
  })

  it('reads a badge and a dot on every call, so a count follows its data', () => {
    let tasks = 3
    const navigation = nav([
      {
        id: 'assigned',
        text: 'Assigned',
        placement: 'main',
        icon: 'tray',
        badge: () => (tasks > 0 ? { text: String(tasks), tone: 'faded' } : null),
        dot: () => tasks > 5,
      },
    ])

    expect(navigation.items('main')[0]).toMatchObject({
      badge: { text: '3', tone: 'faded' },
      dot: false,
    })

    tasks = 9
    expect(navigation.items('main')[0]).toMatchObject({ badge: { text: '9' }, dot: true })

    tasks = 0
    expect(navigation.items('main')[0]!.badge).toBeUndefined()
  })

  it('keeps a list row that has no page, and drops an item whose page is not available', () => {
    const ids = nav([
      { id: 'pinned', text: 'Pinned', placement: 'main', icon: 'push-pin', list: true },
      { id: 'gone', text: 'Gone', placement: 'main', icon: 'gear', to: () => null },
    ])
      .items('main')
      .map((item) => item.id)

    expect(ids).toEqual(['pinned'])
  })
})

describe('createIdentity', () => {
  it('merges what each module says, and follows it', () => {
    const name = ref('Ali')
    const identity = createIdentity([
      mod('auth', { identity: () => ({ user: { name: name.value } }) }),
      mod('workspace', { identity: () => ({ workspace: { name: 'Adobe' } }) }),
      mod('other'),
    ])

    expect(identity.value).toEqual({ user: { name: 'Ali' }, workspace: { name: 'Adobe' } })
    name.value = 'Sara'
    expect(identity.value.user?.name).toBe('Sara')
  })
})
