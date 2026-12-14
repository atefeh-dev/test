import { computed, inject, type ComputedRef, type InjectionKey } from 'vue'
import type { RouteLocationRaw } from 'vue-router'
import { ModuleGraphError } from './errors'
import type {
  ModuleDefinition,
  NavBadge,
  NavItem,
  NavPlacement,
  NavSection,
  NavText,
} from './types'

/** A contributed item as the shell receives it: its route is resolved, and it keeps its caption. */
export type ResolvedNavItem = Pick<
  NavItem,
  'id' | 'icon' | 'group' | 'action' | 'tone' | 'list'
> & {
  to?: RouteLocationRaw
  section: NavSection
  dot?: boolean
  badge?: NavBadge
} & NavText

/** What an item says: its literal text, or its label translated by `t`. */
export const navCaption = (item: NavText, t: (key: string) => string) =>
  item.text !== undefined ? item.text : t(item.label)

export interface Navigation {
  items: (placement: NavPlacement) => ResolvedNavItem[]
}

export const NAVIGATION_KEY: InjectionKey<Navigation> = Symbol('navigation')

export function createNavigation(modules: readonly ModuleDefinition[]): Navigation {
  const sources = modules.flatMap((module) => module.navigation ?? [])
  const ids = new Set<string>()

  for (const source of sources) {
    if (typeof source === 'function') continue
    if (ids.has(source.id))
      throw new ModuleGraphError(`Navigation item "${source.id}" is duplicated`)
    ids.add(source.id)
  }

  return {
    items: (placement) =>
      sources
        .flatMap((source) => (typeof source === 'function' ? source() : [source]))
        .filter((item) => item.placement === placement && (item.visible?.() ?? true))
        .sort((a, b) => (a.order ?? 100) - (b.order ?? 100))
        .flatMap((item) => {
          const to = item.to?.()

          if (item.to && !to) return []

          const caption: NavText =
            item.text !== undefined ? { text: item.text } : { label: item.label }

          return [
            {
              id: item.id,
              icon: item.icon,
              group: item.group,
              section: item.section ?? 'product',
              tone: item.tone,
              list: item.list,
              dot: item.dot?.(),
              badge: item.badge?.() ?? undefined,
              to: to ?? undefined,
              action: item.action,
              ...caption,
            },
          ]
        }),
  }
}

export function useNavigation(placement: NavPlacement): ComputedRef<ResolvedNavItem[]> {
  const navigation = inject(NAVIGATION_KEY)

  if (!navigation) throw new Error('Navigation is not installed')

  return computed(() => navigation.items(placement))
}
