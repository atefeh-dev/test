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
    /** Accessible name of the button that expands the sidebar. */
    expandLabel: string
    /** Accessible name of the button that collapses the sidebar. */
    collapseLabel?: string
    /** Accessible name of the landmark. */
    label: string
  }>(),
  { actions: () => [], collapsed: false, collapseLabel: 'Collapse sidebar' },
)

const emit = defineEmits<{ toggle: []; action: [id: string] }>()

const toggleButton = ref<InstanceType<typeof UiSidebarToggle>>()

defineExpose({ focusToggle: () => toggleButton.value?.$el.focus() })
</script>

<template>
  <nav class="ui-page-navigation" :aria-label="props.label">
    <div class="ui-page-navigation__start">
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
    </div>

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
    // Figma: a 60px bar on the weak background with a sub stroke, 16px / 20px padding. The start
    // group sits at the start, the actions at the end; the sidebar begins below the bar.
    display: flex;
    align-items: center;
    justify-content: space-between;
    box-sizing: border-box;
    inline-size: 100%;
    block-size: var(--ui-layout-page-navigation-height);
    min-inline-size: 0;
    padding: var(--ui-space-16) var(--ui-space-20);
    border-block-end: 1px solid var(--ui-color-stroke-sub);
    background: var(--ui-color-bg-weak);

    // Toggle, workspace and breadcrumbs: 24px high with a 20px gap. It shrinks (and the crumbs
    // truncate) before it ever pushes the actions out.
    &__start {
      display: flex;
      flex: 0 1 auto;
      align-items: center;
      gap: var(--ui-space-20);
      block-size: 24px;
      min-inline-size: 0;
      padding-block: var(--ui-space-2);
    }

    // Here the toggle is just its 20px icon, on the bar's start edge.
    .ui-page-navigation__toggle {
      inline-size: 20px;
      block-size: 20px;
      color: var(--ui-color-icon-strong);
    }

    &__brand {
      display: inline-flex;
      flex: none;
      align-items: center;
      gap: var(--ui-space-6);
      min-inline-size: 0;
      padding: 0;
      border: 0;
      border-radius: var(--ui-radius-8);
      background: transparent;
      color: var(--ui-color-text-strong);
      cursor: pointer;
      @include typography.text('label-compact');

      > span { white-space: nowrap; }
      .ui-icon { flex: none; }
      .ui-page-navigation__brand-caret { color: var(--ui-color-icon-strong); }

      &:focus-visible {
        outline: 2px solid var(--ui-color-focus-ring);
        outline-offset: 2px;
      }
    }

    &__breadcrumbs {
      display: flex;
      flex: 0 1 auto;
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

        .ui-icon {
          color: var(--ui-color-text-strong);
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
      min-inline-size: 66px;
      block-size: 28px;
      min-block-size: 28px;
      gap: var(--ui-space-6);
      padding: var(--ui-space-6) var(--ui-space-10);
      border: 0.5px solid var(--ui-color-neutral-250);
      border-radius: var(--ui-radius-6);
      background: var(--ui-color-bg-white);
      color: var(--ui-color-text-secondary);
      box-shadow:
        0 1px 1px rgb(0 0 0 / 5%),
        0 3px 6px -2px rgb(0 0 0 / 2%);
      cursor: pointer;
      @include typography.text('label-compact');

      &:hover {
        background: var(--ui-color-bg-soft);
      }

      &:focus-visible {
        outline: 2px solid var(--ui-color-focus-ring);
        outline-offset: 2px;
      }
    }
  }
}
</style>
