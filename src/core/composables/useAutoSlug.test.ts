import { nextTick, ref } from 'vue'
import { describe, expect, it } from 'vitest'
import { useAutoSlug } from './useAutoSlug'

describe('useAutoSlug', () => {
  it('follows the name until the slug is edited by hand', async () => {
    const name = ref('')
    const slug = ref('')
    useAutoSlug(() => name.value, slug)

    name.value = 'My Workspace'
    await nextTick()
    expect(slug.value).toBe('my-workspace')

    name.value = 'My Workspace 2'
    await nextTick()
    expect(slug.value).toBe('my-workspace-2')

    slug.value = 'custom'
    name.value = 'Another'
    await nextTick()
    expect(slug.value).toBe('custom')
  })

  it('ignores an emptied name', async () => {
    const name = ref('Team')
    const slug = ref('')
    useAutoSlug(() => name.value, slug)

    name.value = ''
    await nextTick()

    expect(slug.value).toBe('')
  })
})
