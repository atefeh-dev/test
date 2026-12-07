<script setup lang="ts">
import type { UiPageNavigationAction, UiPageNavigationCrumb } from './UiPageNavigation.vue'
import { ref } from 'vue'
import UiPageNavigation from './UiPageNavigation.vue'
import tile from '../UiSidebar/demo/workspace-tile.svg'

const items: UiPageNavigationCrumb[] = [
  { label: 'Home', icon: 'building-office' },
  { label: 'Records', icon: 'database' },
  { label: 'People', icon: 'users-three', current: true },
]
const adminItems: UiPageNavigationCrumb[] = [
  { label: 'Administration', icon: 'gear' },
  { label: 'Accounts', icon: 'user-square' },
  { label: 'Users', icon: 'users-three', current: true },
]
const panelOpen = ref(false)
const actions: UiPageNavigationAction[] = [
  { id: 'guide', label: 'Guide', icon: 'map-trifold' },
  { id: 'ask', label: 'Ask', icon: 'chat-text' },
]
</script>

<template>
  <div class="page-navigation-demo">
    <UiPageNavigation
      :brand="{ label: 'Adobe', image: tile }"
      :items="items"
      :actions="actions"
      label="Page navigation"
      expand-label="Expand sidebar"
      collapse-label="Collapse sidebar"
    />
    <UiPageNavigation
      :brand="{ label: 'Adobe', image: tile }"
      :items="items"
      :collapsed="true"
      label="Page navigation"
      expand-label="Expand sidebar"
      collapse-label="Collapse sidebar"
      class="page-navigation-demo__collapsed"
    />
    <UiPageNavigation
      :brand="{ label: 'Adobe', image: tile }"
      :items="adminItems"
      :actions="actions"
      label="Page navigation"
      expand-label="Expand sidebar"
      collapse-label="Collapse sidebar"
      class="page-navigation-demo__admin"
    />
    <UiPageNavigation
      :brand="{ label: 'Adobe', image: tile }"
      :items="items"
      :actions="actions"
      :panel-open="panelOpen"
      panel-label="Toggle side panel"
      label="Page navigation"
      expand-label="Expand sidebar"
      collapse-label="Collapse sidebar"
      class="page-navigation-demo__panel"
      @toggle-panel="panelOpen = !panelOpen"
    />
    <p>Page content</p>
  </div>
</template>

<style lang="scss">
@use '../../styles/functions' as *;
.playground__grid:has(.page-navigation-demo) {
  grid-template-columns: minmax(0, 1fr);
}

.page-navigation-demo {
  inline-size: min(100%, px-to-rem(1168));
  color: var(--ui-color-text-secondary);
}

.page-navigation-demo p {
  margin: var(--ui-space-14) var(--ui-space-16);
  font-size: px-to-rem(13);
}

.page-navigation-demo__collapsed,
.page-navigation-demo__admin,
.page-navigation-demo__panel {
  margin-block-start: var(--ui-space-12);
}
</style>
