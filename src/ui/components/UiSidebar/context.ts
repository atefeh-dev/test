import { inject, ref, type InjectionKey, type Ref } from 'vue'

/** Provided by UiSidebar so its parts can render their icon-only form. */
export const collapsedKey: InjectionKey<Ref<boolean>> = Symbol('ui-sidebar-collapsed')

/** Outside a sidebar nothing is collapsed. */
export const useCollapsed = () => inject(collapsedKey, () => ref(false), true)
