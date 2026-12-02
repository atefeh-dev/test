<script setup lang="ts">
import { ref } from 'vue'
import { UiSidebar, UiSidebarItem } from '../UiSidebar'
import UiAppLayout from '../UiAppLayout/UiAppLayout.vue'
import UiAppBanner from './UiAppBanner.vue'

const visible = ref(true)
</script>

<template>
  <div class="app-banner-demo">
    <!-- Error, Filled: icon, title, description, link button and dismiss icon. -->
    <UiAppBanner
      status="error"
      icon="warning-circle"
      title="Insert your alert title here!"
      description="Insert your description here."
      dismissible
      dismiss-label="Dismiss"
    >
      <template #action><a href="#upgrade">Upgrade</a></template>
    </UiAppBanner>

    <UiAppBanner
      v-for="status in ['warning', 'success', 'information', 'faded'] as const"
      :key="status"
      :status="status"
      icon="info"
      title="Insert your alert title here!"
      description="Insert your description here."
    >
      <template #action><a href="#upgrade">Upgrade</a></template>
    </UiAppBanner>

    <!-- In the page: across the full width, above the sidebar and the page. -->
    <div class="app-banner-demo__page">
      <UiAppLayout>
        <template v-if="visible" #banner>
          <UiAppBanner
            status="error"
            icon="warning-circle"
            title="Insert your alert title here!"
            description="Insert your description here."
            dismissible
            dismiss-label="Dismiss"
            @dismiss="visible = false"
          >
            <template #action><a href="#upgrade">Upgrade</a></template>
          </UiAppBanner>
        </template>
        <template #sidebar>
          <UiSidebar label="Main"
            ><UiSidebarItem href="#home" icon="squares-four">Home</UiSidebarItem></UiSidebar
          >
        </template>
        <p>Page content</p>
      </UiAppLayout>
    </div>
  </div>
</template>

<style>
.playground__grid:has(.app-banner-demo) {
  grid-template-columns: minmax(0, 1fr);
}

.app-banner-demo {
  display: flex;
  flex-direction: column;
  gap: var(--ui-space-12);
  inline-size: min(100%, 1440px);
}

.app-banner-demo__page {
  block-size: 360px;
}

.app-banner-demo__page .ui-app-layout {
  block-size: 100%;
}
</style>
