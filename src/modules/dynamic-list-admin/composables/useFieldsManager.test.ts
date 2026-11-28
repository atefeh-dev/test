import { createPinia, setActivePinia } from 'pinia'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { masterListApi } from '../api'
import { moveItem, useFieldsManager } from './useFieldsManager'

const refresh = vi.fn(() => Promise.resolve())

vi.mock('../api', () => ({
  masterListApi: { fields: vi.fn(), reorderFields: vi.fn(), destroyField: vi.fn() },
}))
vi.mock('@/modules/dynamic-list', async (importOriginal) => ({
  ...(await importOriginal<object>()),
  useDynamicListStore: () => ({ refresh }),
}))

const field = (id: string, order: number) => ({ id, key: id, name: id, type: 'text', order })

beforeEach(() => {
  vi.clearAllMocks()
  setActivePinia(createPinia())
})

describe('moveItem', () => {
  it('moves an item by an offset without mutating the input', () => {
    const items = ['a', 'b', 'c']

    expect(moveItem(items, 2, -1)).toEqual(['a', 'c', 'b'])
    expect(moveItem(items, 0, 1)).toEqual(['b', 'a', 'c'])
    expect(items).toEqual(['a', 'b', 'c'])
  })

  it('leaves the order alone when the move would leave the list', () => {
    expect(moveItem(['a', 'b'], 0, -1)).toEqual(['a', 'b'])
    expect(moveItem(['a', 'b'], 1, 1)).toEqual(['a', 'b'])
    expect(moveItem(['a', 'b'], 5, -1)).toEqual(['a', 'b'])
  })
})

describe('useFieldsManager', () => {
  const setup = async () => {
    vi.mocked(masterListApi.fields).mockResolvedValue([field('b', 2), field('a', 1)] as never)
    const manager = useFieldsManager(() => 'list-1')
    await vi.waitFor(() => expect(manager.fields.value).toHaveLength(2))
    return manager
  }

  it('loads fields in their configured order', async () => {
    const manager = await setup()

    expect(manager.fields.value.map((item) => item.id)).toEqual(['a', 'b'])
  })

  it('reorders optimistically, tells the backend and refreshes the workspace lists', async () => {
    const manager = await setup()
    vi.mocked(masterListApi.reorderFields).mockResolvedValue(undefined)

    const result = await manager.move.run(0, 1)

    expect(result.ok).toBe(true)
    expect(manager.fields.value.map((item) => [item.id, item.order])).toEqual([
      ['b', 0],
      ['a', 1],
    ])
    expect(masterListApi.reorderFields).toHaveBeenCalledWith('list-1', ['b', 'a'])
    expect(refresh).toHaveBeenCalled()
  })

  it('restores the server order and reports the error when reordering fails', async () => {
    const manager = await setup()
    vi.mocked(masterListApi.reorderFields).mockRejectedValue(new Error('nope'))

    const result = await manager.move.run(0, 1)

    expect(result.ok).toBe(false)
    expect(masterListApi.fields).toHaveBeenCalledTimes(2)
    expect(manager.fields.value.map((item) => item.id)).toEqual(['a', 'b'])
  })

  it('reloads and refreshes after a field is deleted or saved', async () => {
    const manager = await setup()
    vi.mocked(masterListApi.destroyField).mockResolvedValue(undefined)

    await manager.remove.run(manager.fields.value[0]!)
    expect(masterListApi.destroyField).toHaveBeenCalledWith('list-1', 'a')
    expect(masterListApi.fields).toHaveBeenCalledTimes(2)

    manager.editing.value = 'new'
    await manager.saved()
    expect(manager.editing.value).toBeNull()
    expect(refresh).toHaveBeenCalledTimes(2)
  })
})
