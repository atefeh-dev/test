<script setup lang="ts">
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import { RouterLink, useRouter } from 'vue-router'
import { navCaption, type ResolvedNavItem } from '@/core/module'
import { UiBadge, UiIcon, UiSidebarItem, UiStatusDot, type UiSidebarItemVariant } from '@/ui'

const props = defineProps<{
  item: ResolvedNavItem
  active?: boolean
  /** `nested` is for an item inside a group. A list row is drawn as a `list` whatever this says. */
  variant?: Extract<UiSidebarItemVariant, 'product' | 'nested'>
}>()

const { t } = useI18n()
const router = useRouter()

// A list row has no page: it only opens the sidebar, so it is never a link.
const variant = computed<UiSidebarItemVariant>(() =>
  props.item.list ? 'list' : (props.variant ?? 'product'),
)
const link = computed(() => !props.item.list && props.item.to)
// A badge goes to the end of the row, unless it says it belongs right after the label.
const spread = computed(() => props.item.badge !== undefined && !props.item.badge.inline)
// What the collapsed rail shows in place of the trailing content: a dot on the icon.
const indicator = computed(() => props.item.badge !== undefined || props.item.dot === true)
const hasTrailing = computed(
  () => props.item.badge !== undefined || props.item.list === true || props.item.dot === true,
)
</script>

<template>
  <UiSidebarItem
    :as="link ? RouterLink : undefined"
    :to="link || undefined"
    :icon="item.icon"
    :variant="variant"
    :tone="item.tone"
    :active="active"
    :spread="spread"
    :indicator="indicator"
    @click="link ? undefined : item.action?.({ router })"
  >
    {{ navCaption(item, t) }}
    <template v-if="hasTrailing" #trailing>
      <UiBadge v-if="item.badge" :tone="item.badge.tone" :shape="item.badge.shape">
        <template v-if="item.badge.icon" #icon
          ><UiIcon :name="item.badge.icon" :size="12"
        /></template>
        {{ navCaption(item.badge, t) }}
      </UiBadge>
      <UiIcon v-if="item.list" name="caret-right" :size="10" />
      <UiStatusDot v-if="item.dot" />
    </template>
  </UiSidebarItem>
</template>
