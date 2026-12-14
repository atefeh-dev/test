<script setup lang="ts">
import { computed, reactive } from 'vue'
import { useI18n } from 'vue-i18n'
import { RouterLink, useRouter } from 'vue-router'
import { navCaption, useProductName, type Identity, type ResolvedNavItem } from '@/core/module'
import {
  UiSidebar,
  UiSidebarDivider,
  UiSidebarGroup,
  UiSidebarIconButton,
  UiSidebarProfile,
  UiSidebarSection,
} from '@/ui'
import NavEntry from './NavEntry.vue'
import type { ListBlock } from './usePanelNavigation'

const emit = defineEmits<{ 'update:collapsed': [collapsed: boolean]; management: [] }>()

const props = withDefaults(
  defineProps<{
    primary: ResolvedNavItem[]
    product: ResolvedNavItem[]
    pinned: ResolvedNavItem[]
    lists: ListBlock[]
    /** Where the footer's user avatar leads, and what it is called. */
    profile: ResolvedNavItem | null
    user?: Identity['user']
    /** Administration, an icon button in the footer that opens and closes the submenu. */
    management: ResolvedNavItem | null
    /** Whether that submenu is open: the button is then the current one. */
    managementOpen?: boolean
    /** Entries that only do something (sign out), icon buttons in the footer. */
    exits: ResolvedNavItem[]
    activeId: string | null
    /** The user's choice, saved in the settings. */
    collapsed?: boolean
    /** Neutral icons while the submenu holds the focus. */
    monochrome?: boolean
  }>(),
  { collapsed: false, monochrome: false, managementOpen: false, user: undefined },
)

const { t } = useI18n()
const router = useRouter()
const productName = useProductName()

// Which groups the user folded. A group is open until they close it.
const closed = reactive(new Set<string>())
const setOpen = (key: string, open: boolean) => (open ? closed.delete(key) : closed.add(key))

// A divider only between blocks that exist.
const dividerAfterTop = computed(
  () =>
    (props.primary.length > 0 || props.product.length > 0) &&
    (props.pinned.length > 0 || props.lists.length > 0),
)
const dividerAfterPinned = computed(() => props.pinned.length > 0 && props.lists.length > 0)
const profileLabel = computed(() =>
  props.user && props.profile ? `${props.user.name}, ${navCaption(props.profile, t)}` : undefined,
)
</script>

<template>
  <UiSidebar
    :label="productName"
    :collapsed="collapsed"
    :monochrome="monochrome"
    @update:collapsed="emit('update:collapsed', $event)"
  >
    <UiSidebarSection
      v-if="primary.length"
      as="nav"
      variant="primary"
      :aria-label="t('nav.primary')"
    >
      <NavEntry
        v-for="item in primary"
        :key="item.id"
        :item="item"
        :active="item.id === activeId"
      />
    </UiSidebarSection>

    <UiSidebarSection v-if="product.length" as="nav" :aria-label="t('nav.main')">
      <NavEntry
        v-for="item in product"
        :key="item.id"
        :item="item"
        :active="item.id === activeId"
      />
    </UiSidebarSection>

    <UiSidebarDivider v-if="dividerAfterTop" />

    <template v-if="pinned.length">
      <NavEntry v-for="item in pinned" :key="item.id" :item="item" />
    </template>

    <UiSidebarDivider v-if="dividerAfterPinned" />

    <UiSidebarSection v-if="lists.length" as="nav" variant="lists" :aria-label="t('nav.lists')">
      <template v-for="block in lists" :key="block.kind === 'group' ? block.key : block.item.id">
        <UiSidebarGroup
          v-if="block.kind === 'group'"
          :icon="block.group.icon"
          :label="t(block.group.label)"
          :open="!closed.has(block.key)"
          @update:open="setOpen(block.key, $event)"
        >
          <NavEntry
            v-for="item in block.items"
            :key="item.id"
            :item="item"
            variant="nested"
            :active="item.id === activeId"
          />
        </UiSidebarGroup>
        <NavEntry v-else :item="block.item" />
      </template>
    </UiSidebarSection>

    <template #footer>
      <UiSidebarProfile
        :as="profile?.to ? RouterLink : undefined"
        :to="profile?.to"
        :name="user?.name"
        :avatar="user?.avatar"
        :label="profileLabel"
        :pill="profile ? navCaption(profile, t) : undefined"
      >
        <template #actions>
          <UiSidebarIconButton
            v-if="management"
            :icon="management.icon"
            :label="navCaption(management, t)"
            :active="managementOpen"
            @click="emit('management')"
          />
          <UiSidebarIconButton
            v-for="exit in exits"
            :key="exit.id"
            :icon="exit.icon"
            :label="navCaption(exit, t)"
            @click="exit.action?.({ router })"
          />
        </template>
      </UiSidebarProfile>
    </template>
  </UiSidebar>
</template>
