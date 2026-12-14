<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import type { Identity, ResolvedNavItem } from '@/core/module'
import {
  UiSegmentedControl,
  UiSidebarAccount,
  UiSidebarDivider,
  UiSidebarHeading,
  UiSidebarPanel,
  UiSidebarSection,
} from '@/ui'
import NavEntry from './NavEntry.vue'

const props = withDefaults(
  defineProps<{
    items: ResolvedNavItem[]
    activeId: string | null
    user?: Identity['user']
    open?: boolean
  }>(),
  { open: true, user: undefined },
)

const { t } = useI18n()

// The three sections of the design, in its order. A module puts a page in one of them with the
// `group` of its item (`nav.accounts`, `nav.product`, `nav.system`); a page with no group goes
// to the last one.
const SECTIONS = ['accounts', 'product', 'system'] as const
type Section = (typeof SECTIONS)[number]

const sectionOf = (item: ResolvedNavItem): Section =>
  SECTIONS.find((section) => item.group?.label === `nav.${section}`) ?? 'system'

// Only sections that have pages are offered.
const sections = computed(() =>
  SECTIONS.filter((section) => props.items.some((item) => sectionOf(item) === section)),
)
const options = computed(() =>
  sections.value.map((section) => ({
    value: section,
    label: t(`nav.${section}`),
  })),
)

// The section on show is the user's choice, and follows the page when it changes (opening an
// admin page from the address shows the section it belongs to).
const chosen = ref<Section | null>(null)
const activeSection = computed(() => {
  const item = props.items.find((entry) => entry.id === props.activeId)

  return item ? sectionOf(item) : null
})
watch(
  activeSection,
  (section) => {
    if (section) chosen.value = section
  },
  { immediate: true },
)

const current = computed<Section | undefined>({
  get: () =>
    chosen.value && sections.value.includes(chosen.value) ? chosen.value : sections.value[0],
  set: (value) => (chosen.value = value ?? null),
})
const visible = computed(() => props.items.filter((item) => sectionOf(item) === current.value))
const title = computed(() => (current.value ? t(`nav.${current.value}_title`) : ''))
</script>

<template>
  <UiSidebarPanel :open="open">
    <template v-if="user" #header>
      <UiSidebarAccount
        :name="user.name"
        :role="user.role ? t(user.role) : undefined"
        :avatar="user.avatar"
      />
    </template>
    <template v-if="current">
      <UiSegmentedControl
        :model-value="current"
        :label="t('nav.management_section')"
        :options="options"
        :surface="current === 'accounts' ? 'weak' : 'white'"
        @update:model-value="current = $event as Section"
      />
      <UiSidebarHeading :title="title" :description="t(`nav.${current}_description`)" />
      <UiSidebarDivider />
      <UiSidebarSection as="nav" :aria-label="t('nav.section_pages', { title })">
        <NavEntry
          v-for="item in visible"
          :key="item.id"
          :item="item"
          :active="item.id === activeId"
        />
      </UiSidebarSection>
    </template>
  </UiSidebarPanel>
</template>
