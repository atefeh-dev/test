import { defineStore } from 'pinia'
import { computed, ref } from 'vue'
import { useAuthStore } from '@/modules/auth'
import { workspaceApi } from './api'
import type { Workspace } from './types'

export const useWorkspaceStore = defineStore('workspace', () => {
  const workspaces = ref<Workspace[]>([])
  const selectedId = ref<string | null>(null)
  const loaded = ref(false)

  const selected = computed(
    () => workspaces.value.find((item) => item.id === selectedId.value) ?? null,
  )
  const selectedSlug = computed(() => selected.value?.slug ?? null)

  async function load(slug?: string) {
    const dashboard = await workspaceApi.dashboard(slug)

    workspaces.value = dashboard.workspaces
    selectedId.value =
      dashboard.workspaces.find((item) => item.slug === slug)?.id ??
      dashboard.user.selected_workspace_id ??
      null
    loaded.value = true

    useAuthStore().setUser(dashboard.user)
  }

  function reset() {
    workspaces.value = []
    selectedId.value = null
    loaded.value = false
  }

  return { workspaces, selected, selectedSlug, loaded, load, reset }
})
