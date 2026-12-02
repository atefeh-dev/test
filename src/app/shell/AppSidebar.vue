<script setup lang="ts">
import { useI18n } from 'vue-i18n'
import type { ResolvedNavItem } from '@/core/module'
import { useProductName } from '@/core/module'
import {
  UiSidebar,
  UiSidebarSection,
} from '@/ui'
import NavEntry from './NavEntry.vue'

withDefaults(
  defineProps<{
    main: ResolvedNavItem[]
    /** Entries pinned to the bottom: management and the account. */
    footer: ResolvedNavItem[]
    activeId: string | null
    /** The user's choice, saved in the settings. */
    collapsed?: boolean
    /** Use the administrator's grayscale avatar treatment when collapsed. */
    monochromeWhenCollapsed?: boolean
  }>(),
  { collapsed: false, monochromeWhenCollapsed: false },
)

const { t } = useI18n()
const product = useProductName()
</script>

<template>
  <UiSidebar
    :label="product"
    :collapsed="collapsed"
    :monochrome-when-collapsed="monochromeWhenCollapsed"
  >
    <UiSidebarSection as="nav" :aria-label="t('nav.main')">
      <NavEntry v-for="item in main" :key="item.id" :item="item" :active="item.id === activeId" />
    </UiSidebarSection>

    <template #footer>
      <UiSidebarSection
        v-if="footer.length > 0"
        as="nav"
        variant="account"
        :aria-label="t('nav.account')"
      >
        <NavEntry
          v-for="item in footer"
          :key="item.id"
          :item="item"
          :active="item.id === activeId"
          variant="account"
        />
      </UiSidebarSection>
    </template>
  </UiSidebar>
</template>
