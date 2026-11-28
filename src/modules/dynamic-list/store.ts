import { defineStore } from 'pinia'
import { computed, ref } from 'vue'
import { useWorkspaceStore } from '@/modules/workspace'
import { dynamicListApi } from './api'
import type { DynamicListWithFields } from './types'

export const useDynamicListStore = defineStore('dynamic-list', () => {
  const workspace = useWorkspaceStore()
  const cache = ref<Record<string, DynamicListWithFields[]>>({})
  const inflight = new Map<string, Promise<void>>()

  const lists = computed(() => cache.value[workspace.selectedSlug ?? ''] ?? [])
  const activeLists = computed(() => lists.value.filter((list) => list.is_active))

  const bySlug = (slug: string) => lists.value.find((list) => list.slug === slug) ?? null
  const byId = (id: string) => lists.value.find((list) => list.id === id) ?? null

  function load(slug: string): Promise<void> {
    const pending =
      inflight.get(slug) ??
      dynamicListApi
        .withFields(slug)
        .then((loaded) => {
          cache.value = { ...cache.value, [slug]: loaded }
        })
        .finally(() => inflight.delete(slug))

    inflight.set(slug, pending)
    return pending
  }

  async function ensure() {
    const slug = workspace.selectedSlug

    if (slug && !cache.value[slug]) await load(slug)
  }

  async function refresh() {
    const slug = workspace.selectedSlug

    if (slug) await load(slug)
  }

  function clear() {
    cache.value = {}
    inflight.clear()
  }

  return { lists, activeLists, bySlug, byId, ensure, refresh, clear }
})
