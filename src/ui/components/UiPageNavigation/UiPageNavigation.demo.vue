<script setup lang="ts">
import type { UiPageNavigationAction, UiPageNavigationCrumb } from './UiPageNavigation.vue'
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
const actions: UiPageNavigationAction[] = [
  { id: 'instruction', label: 'Instruction', icon: 'book-open-text' },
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
    <p>Page content</p>
  </div>
</template>

<style>
.playground__grid:has(.page-navigation-demo) {
  grid-template-columns: minmax(0, 1fr);
}

.page-navigation-demo {
  inline-size: min(100%, 1168px);
  color: var(--ui-color-text-secondary);
}

.page-navigation-demo p {
  margin: var(--ui-space-14) var(--ui-space-16);
  font-size: 13px;
}

.page-navigation-demo__collapsed,
.page-navigation-demo__admin {
  margin-block-start: var(--ui-space-12);
}
</style>
