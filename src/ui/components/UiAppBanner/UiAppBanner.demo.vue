<script setup lang="ts">
import { ref } from 'vue'
import type { IconName } from '../UiIcon'
import UiAppBanner, { type UiAppBannerStatus } from './UiAppBanner.vue'

// One banner per Figma status, in the order of the Figma component set, with its own icon.
const statuses: { status: UiAppBannerStatus; icon: IconName }[] = [
  { status: 'error', icon: 'warning-circle' },
  { status: 'warning', icon: 'warning' },
  { status: 'success', icon: 'check-circle' },
  { status: 'information', icon: 'info' },
  { status: 'faded', icon: 'sparkle' },
]

const dismissed = ref(new Set<UiAppBannerStatus>())
const dismiss = (status: UiAppBannerStatus) =>
  (dismissed.value = new Set(dismissed.value).add(status))
</script>

<template>
  <!-- Drawn at the Figma frame: 1440px wide, each banner 36px high. -->
  <div class="app-banner-demo">
    <template v-for="{ status, icon } in statuses" :key="status">
      <UiAppBanner
        v-if="!dismissed.has(status)"
        :status="status"
        :icon="icon"
        title="Insert your alert title here!"
        description="Insert your description here."
        dismissible
        dismiss-label="Dismiss"
        @dismiss="dismiss(status)"
      >
        <template #action><a href="#upgrade">Upgrade</a></template>
      </UiAppBanner>
    </template>
  </div>
</template>

<style lang="scss">
@use '../../styles/functions' as *;
.playground__grid:has(.app-banner-demo) {
  grid-template-columns: minmax(0, 1fr);
}

.app-banner-demo {
  display: flex;
  flex-direction: column;
  align-self: start;
  inline-size: px-to-rem(1440);
  max-inline-size: none;
}
</style>
