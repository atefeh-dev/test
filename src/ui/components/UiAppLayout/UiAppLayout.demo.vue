<script setup lang="ts">
import { UiSidebar, UiSidebarItem } from '../UiSidebar'
import UiAppLayout from './UiAppLayout.vue'

const COLUMNS = 12
</script>

<template>
  <div class="app-layout-demo">
    <UiAppLayout>
      <template #sidebar>
        <UiSidebar collapsed label="Main">
          <UiSidebarItem href="#home" icon="squares-four">Home</UiSidebarItem>
        </UiSidebar>
      </template>
      <div class="app-layout-demo__columns">
        <span v-for="column in COLUMNS" :key="column" class="app-layout-demo__column" />
      </div>
    </UiAppLayout>
  </div>
</template>

<style lang="scss">
@use '../../styles/functions' as *;
/* The layout fills the viewport; the demo frame gives it a fixed stage instead. */
.app-layout-demo {
  block-size: px-to-rem(360);
  inline-size: px-to-rem(1440);
}

.app-layout-demo .ui-app-layout {
  block-size: 100%;
}

/* Each column of the grid, drawn so the spans can be compared with the Figma grid. */
.app-layout-demo__columns {
  display: grid;
  grid-template-columns: subgrid;
  block-size: 100%;
}

.app-layout-demo__column {
  background: var(--ui-color-bg-brand-subtle);
}
</style>
