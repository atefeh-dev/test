<script setup lang="ts">
import { ref } from 'vue'
import { UiAvatar } from '../../UiAvatar'
import { UiSegmentedControl } from '../../UiSegmentedControl'
import {
  UiSidebarDivider,
  UiSidebarHeading,
  UiSidebarItem,
  UiSidebarLayout,
  UiSidebarPanel,
  UiSidebarSection,
} from '..'
import avatar from './avatar.svg'
import BrandFooter from './BrandFooter.vue'
import { ADMIN_PANELS, ADMIN_SECTIONS, type AdminSection } from './data'
import SidebarRail from './SidebarRail.vue'

const props = withDefaults(defineProps<{ section?: AdminSection }>(), { section: 'accounts' })

const current = ref(props.section)
</script>

<template>
  <div class="administrator-showcase">
    <UiSidebarLayout>
      <SidebarRail mode="administrator" collapsed />

      <UiSidebarPanel>
        <template #header>
          <UiSidebarItem href="#profile" variant="profile">
            <template #icon><UiAvatar :src="avatar" /></template>
            Ali Hariri
            <template #trailing>Administrator</template>
          </UiSidebarItem>
        </template>

        <UiSegmentedControl
          v-model="current"
          label="Administration"
          :options="ADMIN_SECTIONS"
          :surface="current === 'accounts' ? 'weak' : 'white'"
        />
        <UiSidebarHeading
          :title="ADMIN_PANELS[current].title"
          :description="ADMIN_PANELS[current].description"
        />
        <UiSidebarDivider />
        <UiSidebarSection>
          <UiSidebarItem
            v-for="item in ADMIN_PANELS[current].items"
            :key="item.label"
            href="#item"
            :icon="item.icon"
          >
            {{ item.label }}
          </UiSidebarItem>
        </UiSidebarSection>

        <template #footer><BrandFooter /></template>
      </UiSidebarPanel>
    </UiSidebarLayout>
  </div>
</template>

<style>
.administrator-showcase {
  block-size: 900px;
  inline-size: max-content;
}
</style>
