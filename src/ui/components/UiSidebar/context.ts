import { inject, type InjectionKey, type Ref } from 'vue'

/** Provided by UiSidebar so its parts can render their icon-only form. */
export const collapsedKey: InjectionKey<Ref<boolean>> = Symbol('ui-sidebar-collapsed')

export const useCollapsed = () => inject(collapsedKey, null)
