<script setup lang="ts">
import { UiIcon, type IconName } from '../UiIcon'
import { UiSidebarToggle } from '../UiSidebar'

export type UiPageNavigationCrumb = {
  label: string
  icon?: IconName
  image?: string
  /** The last crumb is the current page unless another one says so. */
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
    collapseLabel: string
    /** Accessible name of the landmark. */
    label: string
    /**
     * Accessible name of the button at the end of the bar that opens and closes a side panel on the
     * page. The button is drawn only when this is set.
     */
    panelLabel?: string
    /** Whether that side panel is open. */
    panelOpen?: boolean
  }>(),
  { actions: () => [], collapsed: false, panelOpen: false },
)

const emit = defineEmits<{ toggle: []; action: [id: string]; togglePanel: [] }>()

// Sizes of the leading icon or image: one value drives both, so they cannot drift apart.
const BRAND_SIZE = 20
const CRUMB_SIZE = 16
const CARET_SIZE = 14

const isCurrent = (item: UiPageNavigationCrumb, index: number) =>
  item.current ?? index === props.items.length - 1
</script>

<template>
  <nav class="ui-page-navigation" :aria-label="label">
    <div class="ui-page-navigation__start">
      <UiSidebarToggle
        class="ui-page-navigation__toggle"
        :label="collapsed ? expandLabel : collapseLabel"
        :aria-expanded="String(!collapsed)"
        @click="emit('toggle')"
      />

      <button v-if="brand" class="ui-page-navigation__brand" type="button">
        <img
          v-if="brand.image"
          class="ui-page-navigation__image"
          :src="brand.image"
          :width="BRAND_SIZE"
          :height="BRAND_SIZE"
          alt=""
        />
        <UiIcon v-else-if="brand.icon" :name="brand.icon" :size="BRAND_SIZE" />
        <span>{{ brand.label }}</span>
        <UiIcon class="ui-page-navigation__brand-caret" name="caret-up-down" :size="CARET_SIZE" />
      </button>

      <ol class="ui-page-navigation__breadcrumbs">
        <li
          v-for="(item, index) in items"
          :key="`${item.label}-${index}`"
          class="ui-page-navigation__crumb"
        >
          <span v-if="index" class="ui-page-navigation__separator" aria-hidden="true">/</span>
          <span
            class="ui-page-navigation__crumb-content"
            :class="{ 'ui-page-navigation__crumb-content--current': isCurrent(item, index) }"
            :aria-current="isCurrent(item, index) ? 'page' : undefined"
          >
            <img
              v-if="item.image"
              class="ui-page-navigation__image"
              :src="item.image"
              :width="CRUMB_SIZE"
              :height="CRUMB_SIZE"
              alt=""
            />
            <UiIcon v-else-if="item.icon" :name="item.icon" :size="CRUMB_SIZE" />
            <span>{{ item.label }}</span>
          </span>
        </li>
      </ol>
    </div>

    <div v-if="actions.length || panelLabel" class="ui-page-navigation__end">
      <div v-if="actions.length" class="ui-page-navigation__actions">
        <button
          v-for="action in actions"
          :key="action.id"
          class="ui-page-navigation__action"
          type="button"
          @click="emit('action', action.id)"
        >
          <UiIcon :name="action.icon" :size="CRUMB_SIZE" />
          <span>{{ action.label }}</span>
        </button>
      </div>

      <UiSidebarToggle
        v-if="panelLabel"
        class="ui-page-navigation__panel-toggle"
        :label="panelLabel"
        :aria-expanded="String(panelOpen)"
        @click="emit('togglePanel')"
      />
    </div>
  </nav>
</template>

<style lang="scss">
@use '../../styles/functions' as *;
@use '../../styles/mixins';
@use '../../styles/typography';

@layer ui.components {
  .ui-page-navigation {
    // Figma: a 60px bar on the weak background with a sub stroke, 16px / 20px padding. The start
    // group sits at the start, the actions at the end; the sidebar begins below the bar.
    display: flex;
    align-items: center;
    justify-content: space-between;
    inline-size: 100%;
    block-size: var(--ui-layout-page-navigation-height);
    min-inline-size: 0;
    padding: var(--ui-space-16) var(--ui-space-20);
    border-block-end: var(--ui-stroke-sm) solid var(--ui-color-stroke-sub);
    background: var(--ui-color-bg-weak);

    // Toggle, workspace and breadcrumbs: 24px high with a 20px gap. It shrinks (and the crumbs
    // truncate) before it ever pushes the actions out.
    &__start {
      display: flex;
      flex: 0 1 auto;
      align-items: center;
      gap: var(--ui-space-20);
      block-size: px-to-rem(24);
      min-inline-size: 0;
      padding-block: var(--ui-space-2);
    }

    // Here the toggle is just its icon, on the bar's start edge, in the strong color.
    .ui-page-navigation__toggle {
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

      > span {
        white-space: nowrap;
      }

      .ui-icon {
        flex: none;
      }

      .ui-page-navigation__brand-caret {
        color: var(--ui-color-icon-strong);
      }

      @include mixins.focus-ring;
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
      @include typography.text('label-compact');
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

    // Its size comes from the `width` and `height` attributes.
    &__image {
      display: block;
      flex: none;
      object-fit: contain;
    }

    // The end of the bar: the actions, then the side panel toggle.
    &__end {
      display: flex;
      flex: none;
      align-items: center;
      gap: var(--ui-space-12);
    }

    &__actions {
      display: flex;
      flex: none;
      align-items: center;
      gap: var(--ui-space-6);
    }

    // The sidebar toggle mirrored: its panel is on the end side. The icon also flips under rtl, so
    // the two flips cancel there and the panel stays on the end side in both directions.
    .ui-page-navigation__panel-toggle {
      color: var(--ui-color-icon-strong);
      scale: -1 1;
    }

    &__action {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      min-inline-size: px-to-rem(66);
      block-size: px-to-rem(28);
      gap: var(--ui-space-6);
      padding: var(--ui-space-6) var(--ui-space-10);
      border: 0.5px solid var(--ui-color-border-action);
      border-radius: var(--ui-radius-6);
      background: var(--ui-color-bg-white);
      color: var(--ui-color-text-secondary);
      box-shadow: var(--ui-shadow-action);
      cursor: pointer;
      @include typography.text('label-compact');

      // The hover of every raised action button (`UiButton`).
      &:hover {
        background: var(--ui-color-bg-hover);
        box-shadow: var(--ui-shadow-action-hover);
      }

      @include mixins.focus-ring;
    }
  }
}
</style>
