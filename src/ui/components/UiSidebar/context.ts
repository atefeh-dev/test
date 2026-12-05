import { inject, ref, type InjectionKey, type Ref } from 'vue'

/** Provided by UiSidebar so its parts can render their icon-only form. */
export const collapsedKey: InjectionKey<Ref<boolean>> = Symbol('ui-sidebar-collapsed')

/** Provided by UiSidebar: asks the owner of `collapsed` to open the sidebar. */
export const expandKey: InjectionKey<() => void> = Symbol('ui-sidebar-expand')

/** Outside a sidebar nothing is collapsed. */
export const useCollapsed = () => inject(collapsedKey, () => ref(false), true)

/** Rows that open a longer view (lists, groups) call this when clicked in the narrow rail. */
export const useExpandSidebar = () => inject(expandKey, () => {}, true)
