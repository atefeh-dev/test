<script setup lang="ts">
import { nextTick, ref, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import { RouterLink } from 'vue-router'
import type { ResolvedNavItem } from '@/core/module'
import { useProductName } from '@/core/module'
import { AppRoute } from '@/core/router/names'
import {
  UiSidebar,
  UiSidebarAction,
  UiSidebarDivider,
  UiSidebarHeader,
  UiSidebarItem,
  UiSidebarSection,
} from '@/ui'
import NavEntry from './NavEntry.vue'

const props = withDefaults(
  defineProps<{
    main: ResolvedNavItem[]
    /** Entries pinned to the bottom: management and the account. */
    footer: ResolvedNavItem[]
    activeId: string | null
    collapsed?: boolean
    monochromeWhenCollapsed?: boolean
    /** Offers the buttons that collapse and expand the sidebar. */
    collapsible?: boolean
  }>(),
  { collapsed: false, monochromeWhenCollapsed: false, collapsible: true },
)

const emit = defineEmits<{ toggle: [] }>()

const { t } = useI18n()
const product = useProductName()

// The button that was pressed leaves the page, so keyboard focus moves to the one that replaces it.
const collapseButton = ref<InstanceType<typeof UiSidebarAction>>()

watch(
  () => props.collapsed,
  async (collapsed) => {
    if (!collapsed) {
      await nextTick()
      collapseButton.value?.$el.focus()
    }
  },
)

async function toggle() {
  emit('toggle')
  await nextTick()
  if (!props.collapsed) collapseButton.value?.$el.focus()
}
</script>

<template>
  <UiSidebar
    :label="product"
    :collapsed="collapsed"
    :monochrome-when-collapsed="monochromeWhenCollapsed"
  >
    <UiSidebarHeader>
      <UiSidebarItem
        :as="RouterLink"
        :to="{ name: AppRoute.Home }"
        icon="building-office"
        tone="brand"
      >
        {{ product }}
      </UiSidebarItem>
      <template v-if="collapsible" #actions>
        <UiSidebarAction
          ref="collapseButton"
          icon="sidebar-simple"
          :label="t('nav.collapse_sidebar')"
          @click="toggle"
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
