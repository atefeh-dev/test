import { computed, inject, type ComputedRef, type InjectionKey } from 'vue'
import type { Identity, ModuleDefinition } from './types'

export const IDENTITY_KEY: InjectionKey<ComputedRef<Identity>> = Symbol('identity')

/** Merges what each module says about the session: auth names the user, workspace the workspace. */
export function createIdentity(modules: readonly ModuleDefinition[]): ComputedRef<Identity> {
  const sources = modules.flatMap((module) => (module.identity ? [module.identity] : []))

  return computed(() => Object.assign({}, ...sources.map((source) => source())) as Identity)
}

/** Empty when no module contributes one, so a layout can always be mounted. */
export const useIdentity = (): ComputedRef<Identity> =>
  inject(IDENTITY_KEY, null) ?? computed<Identity>(() => ({}))
