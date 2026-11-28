import { ModuleGraphError } from './errors'
import type { ModuleDefinition } from './types'

export function resolveModules(modules: readonly ModuleDefinition[]): ModuleDefinition[] {
  const byId = new Map<string, ModuleDefinition>()

  for (const module of modules) {
    if (byId.has(module.id)) {
      throw new ModuleGraphError(`Module "${module.id}" is included more than once`)
    }
    byId.set(module.id, module)
  }

  const ordered: ModuleDefinition[] = []
  const state = new Map<string, 'visiting' | 'done'>()

  const visit = (module: ModuleDefinition, path: string[]) => {
    if (state.get(module.id) === 'done') return

    if (state.get(module.id) === 'visiting') {
      throw new ModuleGraphError(`Circular module dependency: ${[...path, module.id].join(' → ')}`)
    }

    state.set(module.id, 'visiting')

    for (const id of module.requires ?? []) {
      const dependency = byId.get(id)

      if (!dependency) {
        throw new ModuleGraphError(
          `Module "${module.id}" requires "${id}", which this product does not include`,
        )
      }
      visit(dependency, [...path, module.id])
    }

    state.set(module.id, 'done')
    ordered.push(module)
  }

  modules.forEach((module) => visit(module, []))

  return ordered
}
