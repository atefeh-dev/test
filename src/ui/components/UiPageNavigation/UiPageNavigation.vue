<script setup lang="ts">
import { ref } from 'vue'
import { UiIcon, type IconName } from '../UiIcon'
import { UiSidebarToggle } from '../UiSidebar'

export type UiPageNavigationCrumb = {
  label: string
  icon?: IconName
  image?: string
  current?: boolean
}
export type UiPageNavigationBrand = { label: string; icon?: IconName; image?: string }
export type UiPageNavigationAction = { id: string; label: string; icon: IconName }

const props = withDefaults(
  defineProps<{
    items: UiPageNavigationCrumb[]
    brand?: UiPageNavigationBrand
    actions?: UiPageNavigationAction[]
    collapsed?: boolean
    /** Extend the navigation bar to meet the sidebar and the app shell edges. */
    attached?: boolean
    /** Accessible name of the button that expands the sidebar. */
    expandLabel: string
    /** Accessible name of the button that collapses the sidebar. */
    collapseLabel?: string
    /** Accessible name of the landmark. */
    label: string
  }>(),
  { actions: () => [], collapsed: false, attached: false, collapseLabel: 'Collapse sidebar' },
)

const emit = defineEmits<{ toggle: []; action: [id: string] }>()

const toggleButton = ref<InstanceType<typeof UiSidebarToggle>>()

defineExpose({ focusToggle: () => toggleButton.value?.$el.focus() })
</script>

<template>
  <nav
    class="ui-page-navigation"
    :class="{ 'ui-page-navigation--attached': attached }"
    :aria-label="props.label"
  >
    <UiSidebarToggle
      ref="toggleButton"
      class="ui-page-navigation__toggle"
      :label="collapsed ? props.expandLabel : props.collapseLabel"
      :aria-expanded="String(!collapsed)"
      @click="emit('toggle')"
    />

    <button v-if="brand" class="ui-page-navigation__brand" type="button" :aria-label="brand.label">
      <img v-if="brand.image" class="ui-page-navigation__brand-image" :src="brand.image" alt="" />
      <UiIcon v-else-if="brand.icon" :name="brand.icon" :size="20" />
      <span>{{ brand.label }}</span>
      <UiIcon class="ui-page-navigation__brand-caret" name="caret-up-down" :size="14" />
    </button>

    <ol class="ui-page-navigation__breadcrumbs">
      <li v-for="(item, index) in items" :key="`${item.label}-${index}`" class="ui-page-navigation__crumb">
        <span v-if="index" class="ui-page-navigation__separator" aria-hidden="true">/</span>
        <span
          class="ui-page-navigation__crumb-content"
          :class="{ 'ui-page-navigation__crumb-content--current': item.current || index === items.length - 1 }"
          :aria-current="item.current || index === items.length - 1 ? 'page' : undefined"
        >
          <img v-if="item.image" class="ui-page-navigation__image" :src="item.image" alt="" />
          <UiIcon v-else-if="item.icon" :name="item.icon" :size="16" />
          <span>{{ item.label }}</span>
        </span>
      </li>
    </ol>

    <div v-if="actions.length && !collapsed" class="ui-page-navigation__actions">
      <button
        v-for="action in actions"
        :key="action.id"
        class="ui-page-navigation__action"
        type="button"
        @click="emit('action', action.id)"
      >
        <UiIcon :name="action.icon" :size="16" />
        <span>{{ action.label }}</span>
      </button>
    </div>
  </nav>
</template>

<style lang="scss">
@use '../../styles/typography';

@layer ui.components {
  .ui-page-navigation {
    display: flex;
    grid-column: 1 / -1;
    align-items: center;
    gap: var(--ui-space-8);
    box-sizing: border-box;
    inline-size: 100%;
    block-size: 60px;
    min-inline-size: 0;
    padding-inline: var(--ui-space-32);
    border-block-end: 1px solid var(--ui-color-stroke-soft);
    background: var(--ui-color-bg-white);

    &--attached {
      inline-size: calc(100% + var(--ui-layout-safe-area) + var(--ui-layout-safe-area));
      margin-block-start: calc(-1 * var(--ui-layout-gutter));
      margin-inline: calc(-1 * var(--ui-layout-safe-area));
    }

    // Here the toggle is a 32px box in the bar, a little further from the edge.
    .ui-page-navigation__toggle {
      inline-size: 32px;
      block-size: 32px;
      margin-inline-start: calc(-1 * var(--ui-space-4));
      margin-inline-end: var(--ui-space-6);
      border-radius: var(--ui-radius-8);
      color: var(--ui-color-icon-strong);
    }

    &__brand {
      display: inline-flex;
      flex: none;
      align-items: center;
      gap: var(--ui-space-6);
      min-inline-size: 0;
      padding: var(--ui-space-4) var(--ui-space-8);
      border: 0;
      border-radius: var(--ui-radius-8);
      background: transparent;
      color: var(--ui-color-text-strong);
      cursor: pointer;
      @include typography.text('label-small');

      > span { white-space: nowrap; }
      .ui-icon { flex: none; }
      .ui-page-navigation__brand-caret { color: var(--ui-color-icon-soft); }

      &:hover { background: var(--ui-color-bg-weak); }
      &:focus-visible {
        outline: 2px solid var(--ui-color-focus-ring);
        outline-offset: 2px;
      }
    }

    &__breadcrumbs {
      display: flex;
      flex: 1;
      align-items: center;
      gap: var(--ui-space-8);
      min-inline-size: 0;
      overflow: hidden;
      margin: 0;
      padding: 0;
      list-style: none;
    }

    &__crumb {
      display: flex;
      flex: 0 1 auto;
      align-items: center;
      gap: var(--ui-space-8);
      min-inline-size: 0;
      overflow: hidden;
      color: var(--ui-color-text-soft);
      @include typography.text('label-small');
    }

    &__crumb-content {
      display: inline-flex;
      align-items: center;
      gap: var(--ui-space-4);
      min-inline-size: 0;
      overflow: hidden;
      white-space: nowrap;

      > span {
        overflow: hidden;
        text-overflow: ellipsis;
      }

      .ui-icon {
        flex: none;
        color: var(--ui-color-icon-soft);
      }

      &--current {
        color: var(--ui-color-text-strong);
        font-weight: 600;

        .ui-icon {
          color: var(--ui-color-icon-strong);
        }
      }
    }

    &__separator {
      color: var(--ui-color-text-soft);
    }

    &__image {
      display: block;
      flex: none;
      inline-size: 16px;
      block-size: 16px;
      object-fit: contain;
    }

    &__brand-image {
      display: block;
      flex: none;
      inline-size: 20px;
      block-size: 20px;
      object-fit: contain;
    }

    &__actions {
      display: flex;
      flex: none;
      align-items: center;
      gap: var(--ui-space-6);
    }

    &__action {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: var(--ui-space-4);
      min-block-size: 28px;
      padding: 0 var(--ui-space-8);
      border: 1px solid var(--ui-color-border-secondary);
      border-radius: var(--ui-radius-8);
      background: var(--ui-color-bg-white);
      color: var(--ui-color-text-secondary);
      cursor: pointer;
      @include typography.text('label-x-small');

      &:hover {
        background: var(--ui-color-bg-weak);
      }

      &:focus-visible {
        outline: 2px solid var(--ui-color-focus-ring);
        outline-offset: 2px;
      }
    }
  }
}
</style>
