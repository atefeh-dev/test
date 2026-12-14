<script setup lang="ts">
import { computed, ref } from 'vue'
import { UiBadge } from '../../UiBadge'
import { UiIcon } from '../../UiIcon'
import { UiStatusDot } from '../../UiStatusDot'
import {
  UiSidebar,
  UiSidebarAction,
  UiSidebarDivider,
  UiSidebarGroup,
  UiSidebarItem,
  UiSidebarSection,
} from '..'
import SidebarProfile from './SidebarProfile.vue'
import { MODES, PRODUCT_ITEMS, RECORDS, type Mode } from './data'

const props = withDefaults(
  defineProps<{
    mode: Mode
    collapsed?: boolean
    managementActive?: boolean
    /** Number shown next to "Assigned to me". */
    tasks?: number
    /** Change it to play the icon's arrival animation. */
    taskNudge?: number
  }>(),
  {
    collapsed: false,
    managementActive: false,
    tasks: 16,
    taskNudge: 0,
  },
)
const emit = defineEmits<{ management: []; 'update:collapsed': [collapsed: boolean] }>()

const isCollapsed = computed(() => props.collapsed)
const rank = (mode: Mode) => MODES.indexOf(mode)
const at = (from: Mode) => rank(props.mode) >= rank(from)
const items = computed(() => PRODUCT_ITEMS.filter((item) => at(item.from)))
const records = ref(true)
// The record the user last picked. List rows (Pinned, Binders, ...) are labels and never selected.
const picked = ref<string | null>(null)
</script>

<template>
  <UiSidebar
    label="Main"
    :collapsed="isCollapsed"
    :monochrome="mode === 'administrator' && managementActive"
    @update:collapsed="emit('update:collapsed', $event)"
  >
    <UiSidebarSection variant="primary">
      <UiSidebarItem href="#start" tone="brand" icon="hand-waving"> Start Here </UiSidebarItem>
      <UiSidebarItem
        v-if="mode === 'business' || mode === 'administrator'"
        href="#assigned"
        icon="tray"
        :nudge="taskNudge"
        spread
      >
        Assigned to me
        <template #trailing>
          <UiBadge tone="faded" shape="pill">
            <template #icon><UiIcon name="list-bullets" :size="12" /></template>
            {{ tasks }}
          </UiBadge>
        </template>
      </UiSidebarItem>
      <UiSidebarItem v-if="mode !== 'free'" href="#notifications" icon="bell">
        Notifications
      </UiSidebarItem>
    </UiSidebarSection>

    <UiSidebarSection>
      <UiSidebarItem
        v-for="item in items"
        :key="item.id"
        :href="`#${item.id}`"
        :icon="item.icon"
        :spread="mode === 'administrator'"
        :active="mode === 'lite' && item.id === 'templates'"
      >
        {{ item.label }}
        <template v-if="mode === 'lite' && item.id === 'automation'" #trailing>
          <UiBadge tone="limited" shape="pill">Limited</UiBadge>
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
          v-for="record in RECORDS[mode]"
          :key="record.label"
          href="#record"
          variant="nested"
          :icon="record.icon"
          :active="picked === `record:${record.label}`"
          @click.prevent="picked = `record:${record.label}`"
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
      <SidebarProfile
        :administrator="mode === 'administrator'"
        :management-active="managementActive"
        @management="emit('management')"
      />
    </template>
  </UiSidebar>
</template>
