import { computed, inject, type ComputedRef, type InjectionKey } from 'vue'
import type { RouteLocationRaw } from 'vue-router'
import { ModuleGraphError } from './errors'
import type { ModuleDefinition, NavItem, NavPlacement } from './types'

export interface ResolvedNavItem {
  id: string
  icon: NavItem['icon']
  label?: string
  text?: string
  to?: RouteLocationRaw
  action?: NavItem['action']
}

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
          return [
            {
              id: item.id,
              icon: item.icon,
              label: item.label,
              text: item.text,
              to: to ?? undefined,
              action: item.action,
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
