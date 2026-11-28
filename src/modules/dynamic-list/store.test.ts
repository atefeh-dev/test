import { createPinia, setActivePinia } from 'pinia'
import { reactive } from 'vue'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { dynamicListApi } from './api'
import { useDynamicListStore } from './store'
import type { DynamicListWithFields } from './types'

const workspace = reactive({ selectedSlug: 'one' as string | null })

vi.mock('@/modules/workspace', () => ({ useWorkspaceStore: () => workspace }))
vi.mock('./api', () => ({ dynamicListApi: { withFields: vi.fn() } }))

const list = (slug: string, is_active = true) =>
  ({ id: slug, slug, name: slug, is_active, fields: [] }) as unknown as DynamicListWithFields

beforeEach(() => {
  workspace.selectedSlug = 'one'
  vi.clearAllMocks()
  setActivePinia(createPinia())
})

describe('dynamic list store', () => {
  it('loads once per workspace and exposes the selected workspace lists', async () => {
    vi.mocked(dynamicListApi.withFields).mockResolvedValue([list('people'), list('old', false)])
    const store = useDynamicListStore()

    await store.ensure()
    await store.ensure()

    expect(dynamicListApi.withFields).toHaveBeenCalledTimes(1)
    expect(store.lists.map((item) => item.slug)).toEqual(['people', 'old'])
    expect(store.activeLists.map((item) => item.slug)).toEqual(['people'])
    expect(store.bySlug('people')?.id).toBe('people')
    expect(store.byId('missing')).toBeNull()

    workspace.selectedSlug = 'two'
    expect(store.lists).toEqual([])
  })

  it('shares one request between concurrent callers', async () => {
    vi.mocked(dynamicListApi.withFields).mockResolvedValue([list('people')])
    const store = useDynamicListStore()

    await Promise.all([store.ensure(), store.ensure()])

    expect(dynamicListApi.withFields).toHaveBeenCalledTimes(1)
  })

  it('refreshes on demand and forgets everything on clear', async () => {
    vi.mocked(dynamicListApi.withFields)
      .mockResolvedValueOnce([list('a')])
      .mockResolvedValueOnce([list('b')])
    const store = useDynamicListStore()

    await store.ensure()
    await store.refresh()
    expect(store.lists.map((item) => item.slug)).toEqual(['b'])

    store.clear()
    expect(store.lists).toEqual([])
  })

  it('does not cache a failed load, so the next call retries', async () => {
    vi.mocked(dynamicListApi.withFields)
      .mockRejectedValueOnce(new Error('down'))
      .mockResolvedValueOnce([list('a')])
    const store = useDynamicListStore()

    await expect(store.ensure()).rejects.toThrow('down')
    await store.ensure()

    expect(store.lists).toHaveLength(1)
  })

  it('does nothing without a selected workspace', async () => {
    workspace.selectedSlug = null

    await useDynamicListStore().ensure()

    expect(dynamicListApi.withFields).not.toHaveBeenCalled()
  })
})
