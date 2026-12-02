<script setup lang="ts">
import { ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { RouterLink } from 'vue-router'
import type { ResolvedNavItem } from '@/core/module'
import { useProductName } from '@/core/module'
import { AppRoute } from '@/core/router/names'
import {
  UiSidebar,
  UiSidebarDivider,
  UiSidebarHeader,
  UiSidebarItem,
  UiSidebarSection,
  UiSidebarToggle,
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
    /** The icon-only rail beside the submenu: always collapsed, with nothing to toggle. */
    rail?: boolean
  }>(),
  { collapsed: false, rail: false },
)

const emit = defineEmits<{ toggle: [] }>()

const { t } = useI18n()
const product = useProductName()

const collapseButton = ref<InstanceType<typeof UiSidebarToggle>>()

// The collapse button leaves the page when the sidebar collapses and returns when it expands;
// whoever owns that state hands focus to it (see PanelLayout).
defineExpose({ focusToggle: () => collapseButton.value?.$el.focus() })
</script>

<template>
  <UiSidebar :label="product" :collapsed="rail || collapsed">
    <UiSidebarHeader>
      <UiSidebarItem
        :as="RouterLink"
        :to="{ name: AppRoute.Home }"
        icon="building-office"
        tone="brand"
      >
        {{ product }}
      </UiSidebarItem>
      <template v-if="!rail" #actions>
        <UiSidebarToggle
          ref="collapseButton"
          :label="t('nav.collapse_sidebar')"
          @click="emit('toggle')"
        />
      </template>
    </UiSidebarHeader>

    <UiSidebarDivider :height="8" />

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
