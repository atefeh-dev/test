import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import { navCaption, useIdentity, useNavigation, type ResolvedNavItem } from '@/core/module'
import type { UiPageNavigationCrumb } from '@/ui'
import { useActiveNavigation } from './useActiveNavigation'

const MANAGEMENT = 'management'

/** A block of the lists section: a group of records, or one row that only opens the sidebar. */
export type ListBlock =
  | {
      kind: 'group'
      key: string
      group: NonNullable<ResolvedNavItem['group']>
      items: ResolvedNavItem[]
    }
  | { kind: 'row'; item: ResolvedNavItem }

/**
 * What the panel layout shows, composed from the navigation the modules contribute: the sidebar's
 * sections, the entry that is current, the footer, and the page's breadcrumbs. The layout only
 * renders it.
 */
export function usePanelNavigation() {
  const { t } = useI18n()
  const identity = useIdentity()
  const main = useNavigation('main')
  const admin = useNavigation('admin')
  const account = useNavigation('account')

  const activeItem = useActiveNavigation([main, admin, account])
  const activeId = computed(() => activeItem.value?.id ?? null)
  const inAdmin = computed(() => admin.value.some((item) => item.id === activeId.value))

  const inSection = (section: ResolvedNavItem['section']) =>
    computed(() => main.value.filter((item) => item.section === section))
  const primary = inSection('primary')
  const product = inSection('product')
  const pinned = inSection('pinned')

  // Items that share a group sit under one heading, at the place of its first item.
  const lists = computed<ListBlock[]>(() => {
    const blocks: ListBlock[] = []

    for (const item of main.value.filter((entry) => entry.section === 'lists')) {
      const block =
        item.group && blocks.find((b) => b.kind === 'group' && b.key === item.group!.label)

      if (block && block.kind === 'group') block.items.push(item)
      else if (item.group)
        blocks.push({ kind: 'group', key: item.group.label, group: item.group, items: [item] })
      else blocks.push({ kind: 'row', item })
    }

    return blocks
  })

  // Administration is one button in the footer. It opens and closes the submenu beside the rail;
  // it has no page of its own.
  const management = computed<ResolvedNavItem | null>(() =>
    admin.value.length
      ? { id: MANAGEMENT, icon: 'gear', label: 'nav.administrator', section: 'product' }
      : null,
  )
  // The first account entry with a page is the user's profile; the ones that only do something
  // (sign out) become the footer's icon buttons.
  const profile = computed(() => account.value.find((item) => item.to) ?? null)
  const exits = computed(() => account.value.filter((item) => !item.to && item.action))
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

  return {
    identity,
    primary,
    product,
    pinned,
    lists,
    admin,
    management,
    profile,
    exits,
    activeId,
    crumbs,
    inAdmin,
  }
}
