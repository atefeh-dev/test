<script setup lang="ts">
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import { navCaption, useNavigation, useProductName, type ResolvedNavItem } from '@/core/module'
import { useSettingsStore } from '@/core/settings/store'
import { UiAppLayout, UiPageNavigation, type UiPageNavigationCrumb } from '@/ui'
import AppSidebar from './AppSidebar.vue'
import { useActiveNavigation } from './useActiveNavigation'

const MANAGEMENT = 'management'

const settings = useSettingsStore()
const { t } = useI18n()
const productName = useProductName()
const main = useNavigation('main')
const admin = useNavigation('admin')
const account = useNavigation('account')

const activeItem = useActiveNavigation([main, admin, account])
const activeId = computed(() => activeItem.value?.id ?? null)

// Administration is one entry in the footer that leads to the first admin page.
const inAdmin = computed(() => admin.value.some((item) => item.id === activeId.value))
const management = computed<ResolvedNavItem[]>(() => {
  const [first] = admin.value

  return first
    ? [{
        id: MANAGEMENT,
        icon: 'gear',
        label: inAdmin.value ? 'nav.administration' : 'nav.management',
        to: first.to,
      }]
    : []
})
const footer = computed(() => [...management.value, ...account.value])
// Inside the admin pages, Administration is the current destination in the sidebar footer.
const railActiveId = computed(() => (inAdmin.value ? MANAGEMENT : activeId.value))
const pageNavigationItems = computed<UiPageNavigationCrumb[]>(() => {
  const item = activeItem.value
  const label = item ? navCaption(item, t) : t('page.home')
  const page = { label, icon: item?.icon ?? 'squares-four', current: true }

  if (!item) return [page]

  if (inAdmin.value) {
    const section = item.group ? [{ label: t(item.group.label), icon: item.group.icon }] : []

    return [{ label: t('nav.administration'), icon: 'gear' }, ...section, page]
  }

  // The page's section comes from the module that contributed the item; the shell names none.
  const group = item?.group ? [{ label: t(item.group.label), icon: item.group.icon }] : []

  return [{ label: t('page.home'), icon: 'building-office' }, ...group, page]
})

const toggleSidebar = () => (settings.sidebarCollapsed = !settings.sidebarCollapsed)
const adminActions = [
  { id: 'guide', label: 'Guide', icon: 'book-open-text' as const },
  { id: 'ask', label: 'Ask', icon: 'chat-text' as const },
]
</script>

<template>
  <UiAppLayout>
    <template #header>
      <UiPageNavigation
        :brand="inAdmin ? undefined : { label: productName, icon: 'building-office' }"
        :items="pageNavigationItems"
        :actions="inAdmin ? adminActions : []"
        :collapsed="settings.sidebarCollapsed"
        :expand-label="t('nav.expand_sidebar')"
        :collapse-label="t('nav.collapse_sidebar')"
        :label="t('nav.page_navigation')"
        @toggle="toggleSidebar"
      />
    </template>

    <template #sidebar>
      <AppSidebar
        :main="main"
        :footer="footer"
        :active-id="railActiveId"
        :collapsed="settings.sidebarCollapsed"
      />
    </template>

    <RouterView v-slot="{ Component, route }">
      <component :is="Component" :key="route.fullPath" />
    </RouterView>
  </UiAppLayout>
</template>
