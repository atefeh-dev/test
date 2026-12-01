<script setup lang="ts">
import { computed, ref } from 'vue'
import { UiAvatar } from '../../UiAvatar'
import { UiBadge } from '../../UiBadge'
import { UiIcon } from '../../UiIcon'
import { UiStatusDot } from '../../UiStatusDot'
import {
  UiSidebar,
  UiSidebarAction,
  UiSidebarDivider,
  UiSidebarGroup,
  UiSidebarHeader,
  UiSidebarItem,
  UiSidebarSection,
  UiSidebarSwitcher,
} from '..'
import avatar from './avatar.svg'
import BrandFooter from './BrandFooter.vue'
import { MODES, PRODUCT_ITEMS, RECORDS, STRONG_ICONS, type Mode } from './data'
import tile from './workspace-tile.svg'

const props = withDefaults(defineProps<{ mode: Mode; collapsed?: boolean }>(), {
  collapsed: false,
})

const emit = defineEmits<{ 'update:collapsed': [collapsed: boolean] }>()

const isCollapsed = computed(() => props.collapsed)
const rank = (mode: Mode) => MODES.indexOf(mode)
const at = (from: Mode) => rank(props.mode) >= rank(from)
const items = computed(() => PRODUCT_ITEMS.filter((item) => at(item.from)))
const records = ref(true)

const toggleCollapse = () => {
  emit('update:collapsed', !props.collapsed)
}
</script>

<template>
  <UiSidebar
    label="Main"
    :collapsed="isCollapsed"
    :monochrome-when-collapsed="mode === 'administrator'"
  >
    <UiSidebarHeader>
      <UiSidebarSwitcher label="Adobe">
        <template #leading><img :src="tile" alt="" width="20" height="20" /></template>
      </UiSidebarSwitcher>
      <template v-if="mode !== 'administrator'" #actions>
        <UiSidebarAction icon="sidebar-simple" label="Collapse sidebar" @click="toggleCollapse" />
      </template>
    </UiSidebarHeader>

    <UiSidebarDivider :height="8" />

    <UiSidebarSection>
      <UiSidebarItem
        href="#start"
        :tone="mode === 'administrator' ? 'default' : 'brand'"
        icon="hand-waving"
      >
        Start Here
      </UiSidebarItem>
      <UiSidebarItem v-if="at('business')" href="#assigned" spread>
        <template #icon><UiAvatar :src="avatar" /></template>
        Assigned to me
        <template #trailing>
          <UiBadge tone="faded" shape="pill">
            <template #icon><UiIcon name="list-bullets" :size="12" /></template>
            16
          </UiBadge>
        </template>
      </UiSidebarItem>
      <UiSidebarItem
        v-for="item in items"
        :key="item.id"
        :href="`#${item.id}`"
        :icon="item.icon"
        :icon-tone="STRONG_ICONS[mode].includes(item.id) ? 'strong' : 'sub'"
        :spread="mode === 'administrator'"
        :active="mode === 'lite' && item.id === 'templates'"
        :disabled="mode === 'lite' && item.id === 'automation'"
      >
        {{ item.label }}
        <template v-if="mode === 'lite' && item.id === 'automation'" #trailing>
          <UiBadge tone="soon" shape="pill">Soon</UiBadge>
        </template>
        <template v-else-if="mode === 'administrator' && item.id === 'forms'" #trailing>
          <UiBadge tone="info">6 New</UiBadge>
        </template>
        <template v-else-if="mode === 'administrator' && item.id === 'automation'" #trailing>
          <UiBadge>12 New</UiBadge>
        </template>
      </UiSidebarItem>
    </UiSidebarSection>

    <UiSidebarDivider />

    <UiSidebarItem href="#pinned" variant="list" icon="push-pin">
      Pinned
      <template #trailing><UiIcon name="caret-right" :size="10" /></template>
    </UiSidebarItem>

    <UiSidebarDivider />

    <UiSidebarSection variant="lists">
      <UiSidebarGroup v-model:open="records" icon="database" label="Records">
        <template #actions>
          <UiSidebarAction icon="list-plus" label="Add record list" :size="18" />
          <UiSidebarAction icon="gear" label="Manage record lists" :size="18" />
        </template>
        <UiSidebarItem
          v-for="record in RECORDS"
          :key="record.label"
          href="#record"
          variant="nested"
          :icon="record.icon"
        >
          {{ record.label }}
        </UiSidebarItem>
      </UiSidebarGroup>
      <UiSidebarItem href="#binders" variant="list" icon="books">
        Binders
        <template #trailing>
          <UiIcon name="caret-right" :size="10" />
          <UiStatusDot />
        </template>
      </UiSidebarItem>
      <UiSidebarItem href="#financials" variant="list" icon="invoice">
        Financials Documents
        <template #trailing><UiIcon name="caret-right" :size="10" /></template>
      </UiSidebarItem>
    </UiSidebarSection>

    <template #footer>
      <UiSidebarItem
        v-if="mode === 'administrator'"
        href="#management"
        variant="account"
        icon="gear"
      >
        Management
      </UiSidebarItem>
      <BrandFooter />
    </template>
  </UiSidebar>
</template>
