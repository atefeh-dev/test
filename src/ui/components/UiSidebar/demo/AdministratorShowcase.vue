<script setup lang="ts">
import { computed, ref } from 'vue'
import { UiAppLayout } from '../../UiAppLayout'
import { UiPageNavigation, type UiPageNavigationCrumb } from '../../UiPageNavigation'
import { UiSegmentedControl } from '../../UiSegmentedControl'
import type { IconName } from '../../UiIcon'
import {
  UiSidebarDivider,
  UiSidebarHeading,
  UiSidebarItem,
  UiSidebarLayout,
  UiSidebarPanel,
  UiSidebarSection,
} from '..'
import { ADMIN_PANELS, ADMIN_SECTIONS, type AdminSection } from './data'
import SidebarAdminHeader from './SidebarAdminHeader.vue'
import SidebarRail from './SidebarRail.vue'

const collapsed = ref(false)
const managementOpen = ref(false)
const current = ref<AdminSection>('accounts')
const sectionIcons: Record<AdminSection, IconName> = {
  accounts: 'user-square',
  product: 'package',
  system: 'gear',
}
const crumbs = computed<UiPageNavigationCrumb[]>(() => [
  { label: 'Administration', icon: 'gear' },
  {
    label: ADMIN_SECTIONS.find((section) => section.value === current.value)!.label,
    icon: sectionIcons[current.value],
  },
  {
    label: ADMIN_PANELS[current.value].items[0]!.label,
    icon: ADMIN_PANELS[current.value].items[0]!.icon,
    current: true,
  },
])
const actions = [
  { id: 'guide', label: 'Guide', icon: 'book-open-text' as const },
  { id: 'ask', label: 'Ask', icon: 'chat-text' as const },
]

const toggleSidebar = () => {
  collapsed.value = !collapsed.value
}
</script>

<template>
  <div class="administrator-showcase">
    <UiAppLayout>
      <template #header>
        <UiPageNavigation
          :items="crumbs"
          :actions="actions"
          :collapsed="collapsed"
          label="Page navigation"
          expand-label="Expand sidebar"
          collapse-label="Collapse sidebar"
          @toggle="toggleSidebar"
        />
      </template>

      <template #sidebar>
        <UiSidebarLayout>
          <SidebarRail
            mode="administrator"
            :collapsed="collapsed"
            :management-active="managementOpen"
            @management="managementOpen = !managementOpen"
            @update:collapsed="collapsed = $event"
          />

          <Transition name="ui-sidebar-panel">
            <UiSidebarPanel v-if="managementOpen">
              <template #header><SidebarAdminHeader /></template>
              <UiSegmentedControl
                v-model="current"
                label="Management section"
                :options="ADMIN_SECTIONS"
                :surface="current === 'accounts' ? 'weak' : 'white'"
              />
              <UiSidebarHeading
                :title="ADMIN_PANELS[current].title"
                :description="ADMIN_PANELS[current].description"
              />
              <UiSidebarDivider />
              <UiSidebarSection as="nav" :aria-label="`${ADMIN_PANELS[current].title} pages`">
                <UiSidebarItem
                  v-for="item in ADMIN_PANELS[current].items"
                  :key="item.label"
                  href="#item"
                  :icon="item.icon"
                >
                  {{ item.label }}
                </UiSidebarItem>
              </UiSidebarSection>
            </UiSidebarPanel>
          </Transition>
        </UiSidebarLayout>
      </template>

      <div class="administrator-showcase__page" aria-hidden="true" />
    </UiAppLayout>
  </div>
</template>

<style>
.playground__grid:has(.administrator-showcase) {
  grid-template-columns: minmax(0, 1fr);
}

.administrator-showcase {
  inline-size: 1168px;
  block-size: 900px;
}

.administrator-showcase .ui-app-layout {
  inline-size: 100%;
  block-size: 100%;
  overflow: clip;
}

.administrator-showcase__page {
  min-block-size: 0;
}
</style>
