import { computed, type Ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import type { ResolvedNavItem } from '@/core/module'

/**
 * The id of the item whose page the user is on. An item also covers the pages below it
 * (a document opened from the documents list), and when several match, the most specific wins
 * (the workspace dashboard is a prefix of every page in the workspace).
 */
export function useActiveNavigation(lists: Ref<ResolvedNavItem[]>[]) {
  const route = useRoute()
  const router = useRouter()

  return computed(() => {
    let active: { id: string; length: number } | null = null

    for (const item of lists.flatMap((list) => list.value)) {
      if (!item.to) continue

      const path = router.resolve(item.to).path.replace(/\/$/, '')
      const covers = route.path === path || route.path.startsWith(`${path}/`)

      if (covers && path.length >= (active?.length ?? 0))
        active = { id: item.id, length: path.length }
    }

    return active?.id ?? null
  })
}
