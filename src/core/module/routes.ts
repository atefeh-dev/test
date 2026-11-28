import type { RouteMeta, RouteRecordRaw } from 'vue-router'
import { ModuleGraphError } from './errors'
import type { AreaDefinition, ModuleDefinition } from './types'

type Area = AreaDefinition & { meta: RouteMeta }

export function buildRoutes(modules: readonly ModuleDefinition[]): RouteRecordRaw[] {
  const areas = new Map<string, Area>()

  for (const module of modules) {
    for (const [key, area] of Object.entries(module.areas ?? {})) {
      if (areas.has(key)) {
        throw new ModuleGraphError(
          `Route area "${key}" is declared more than once (again by "${module.id}")`,
        )
      }
      areas.set(key, { ...area, meta: { ...area.meta } })
    }
  }

  for (const [key, area] of areas) {
    if (area.parent && !areas.has(area.parent)) {
      throw new ModuleGraphError(`Route area "${key}" has unknown parent "${area.parent}"`)
    }
  }

  for (const module of modules) {
    for (const [key, meta] of Object.entries(module.areaMeta ?? {})) {
      const area = areas.get(key)

      if (!area) throw new ModuleGraphError(`Module "${module.id}" targets unknown area "${key}"`)
      Object.assign(area.meta, meta)
    }
  }

  const contributions = new Map<string, RouteRecordRaw[]>()

  for (const module of modules) {
    for (const [key, routes] of Object.entries(module.routes ?? {})) {
      if (!areas.has(key)) {
        throw new ModuleGraphError(`Module "${module.id}" adds routes to unknown area "${key}"`)
      }
      contributions.set(key, [...(contributions.get(key) ?? []), ...routes])
    }
  }

  const build = (key: string): RouteRecordRaw[] => {
    const area = areas.get(key)!
    const nested = [...areas]
      .filter(([, candidate]) => candidate.parent === key)
      .flatMap(([childKey]) => build(childKey))
    const children = [...(contributions.get(key) ?? []), ...nested]

    if (children.length === 0) return []
    if (area.flat) return children

    return [
      {
        path: area.path,
        meta: area.meta,
        children,
        ...(area.component ? { component: area.component } : {}),
      },
    ]
  }

  return [...areas].filter(([, area]) => !area.parent).flatMap(([key]) => build(key))
}
