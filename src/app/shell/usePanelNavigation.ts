import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import { navCaption, useNavigation, type ResolvedNavItem } from '@/core/module'
import type { UiPageNavigationCrumb } from '@/ui'
import { useActiveNavigation } from './useActiveNavigation'

const MANAGEMENT = 'management'

/**
 * What the panel layout shows, composed from the navigation the modules contribute: the sidebar
 * entries, the one that is current, and the page's breadcrumbs. The layout only renders it.
 */
export function usePanelNavigation() {
  const { t } = useI18n()
  const main = useNavigation('main')
  const admin = useNavigation('admin')
  const account = useNavigation('account')

  const activeItem = useActiveNavigation([main, admin, account])
  const activeId = computed(() => activeItem.value?.id ?? null)
  const inAdmin = computed(() => admin.value.some((item) => item.id === activeId.value))

  // Administration is one entry in the footer that leads to the first admin page.
  const management = computed<ResolvedNavItem[]>(() => {
    const [first] = admin.value

    return first
      ? [
          {
            id: MANAGEMENT,
            icon: 'gear',
            label: inAdmin.value ? 'nav.administration' : 'nav.management',
            to: first.to,
          },
        ]
      : []
  })
  const footer = computed(() => [...management.value, ...account.value])
  // Inside the admin pages, Administration is the current destination in the sidebar footer.
  const railActiveId = computed(() => (inAdmin.value ? MANAGEMENT : activeId.value))

  const crumbs = computed<UiPageNavigationCrumb[]>(() => {
    const item = activeItem.value

    if (!item) return [{ label: t('page.home'), icon: 'squares-four', current: true }]

    const root: UiPageNavigationCrumb = inAdmin.value
      ? { label: t('nav.administration'), icon: 'gear' }
      : { label: t('page.home'), icon: 'building-office' }
    // The page's section comes from the module that contributed the item; the shell names none.
    const section: UiPageNavigationCrumb[] = item.group
      ? [{ label: t(item.group.label), icon: item.group.icon }]
      : []
    const page: UiPageNavigationCrumb = {
      label: navCaption(item, t),
      icon: item.icon,
      current: true,
    }

    return [root, ...section, page]
  })

  return { main, footer, railActiveId, crumbs, inAdmin }
}
