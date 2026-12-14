<script setup lang="ts">
import { ref, watch } from 'vue'
import { UiAppLayout } from '../../UiAppLayout'
import {
  UiPageNavigation,
  type UiPageNavigationAction,
  type UiPageNavigationCrumb,
} from '../../UiPageNavigation'
import SidebarRail from './SidebarRail.vue'
import type { Mode } from './data'
import tile from './workspace-tile.svg'

const props = withDefaults(
  defineProps<{ mode: Mode; collapsed?: boolean; tasks?: number; taskNudge?: number }>(),
  { collapsed: false, tasks: 16, taskNudge: 0 },
)

const collapsed = ref(props.collapsed)
watch(
  () => props.collapsed,
  (value) => (collapsed.value = value),
)

const crumbs: UiPageNavigationCrumb[] = [
  { label: 'Home', icon: 'building-office' },
  { label: 'Records', icon: 'database' },
  { label: 'People', icon: 'users-three', current: true },
]
const actions: UiPageNavigationAction[] = [
  { id: 'instruction', label: 'Instruction', icon: 'book-open-text' },
  { id: 'ask', label: 'Ask', icon: 'chat-text' },
]

const toggle = () => {
  collapsed.value = !collapsed.value
}
</script>

<template>
  <div class="sidebar-showcase">
    <UiAppLayout>
      <template #header>
        <UiPageNavigation
          :brand="{ label: 'Adobe', image: tile }"
          :items="crumbs"
          :actions="actions"
          :collapsed="collapsed"
          label="Page navigation"
          expand-label="Expand sidebar"
          collapse-label="Collapse sidebar"
          @toggle="toggle"
        />
      </template>
      <template #sidebar>
        <SidebarRail
          :mode="mode"
          :collapsed="collapsed"
          :tasks="tasks"
          :task-nudge="taskNudge"
          @update:collapsed="collapsed = $event"
        />
      </template>
      <div class="sidebar-showcase__page" aria-hidden="true" />
    </UiAppLayout>
  </div>
</template>

<style lang="scss">
@use '../../../styles/functions' as *;
.playground__grid:has(.sidebar-showcase) {
  grid-template-columns: minmax(0, 1fr);
}

.sidebar-showcase {
  inline-size: px-to-rem(1168);
  block-size: px-to-rem(900);
}

.sidebar-showcase .ui-app-layout {
  inline-size: 100%;
  block-size: 100%;
  overflow: clip;
}

.sidebar-showcase__page {
  min-block-size: 0;
}
</style>
