<script setup lang="ts">
import { useAttrs, type Component } from 'vue'
import { UiIcon, type IconName } from '../UiIcon'

/** One entry per Figma "Variant". */
export type UiButtonVariant = 'secondary'
/** One entry per Figma "Size". */
export type UiButtonSize = 'small'

const props = withDefaults(
  defineProps<{
    /** Element or component to render, for example a router link. Defaults to `a` with an `href`, else `button`. */
    as?: string | Component
    variant?: UiButtonVariant
    size?: UiButtonSize
    /** Left icon, 16px. */
    icon?: IconName
    /** Only applies to a real `button`: the default is `button`, so it never submits a form by accident. */
    type?: 'button' | 'submit' | 'reset'
  }>(),
  { variant: 'secondary', size: 'small', type: 'button' },
)

defineOptions({ inheritAttrs: false })

// `attrs` is not reactive, so this is a function (re-read on every render), not a computed.
const attrs = useAttrs()
const tag = () => props.as ?? (attrs.href ? 'a' : 'button')
</script>

<template>
  <component
    :is="tag()"
    v-bind="attrs"
    :type="tag() === 'button' ? type : undefined"
    :class="['ui-button', `ui-button--${variant}`, `ui-button--${size}`]"
  >
    <UiIcon v-if="icon" class="ui-button__icon" :name="icon" :size="16" />
    <span class="ui-button__label"><slot /></span>
  </component>
</template>

<style lang="scss">
@use '../../styles/functions' as *;
@use '../../styles/mixins';
@use '../../styles/typography';

@layer ui.components {
  // Figma's raised action button: 28px high at least, 6px by 10px of padding around a label that
  // has 4px of its own at each side, a half-pixel border and a 6px radius. It hugs its label.
  .ui-button {
    @include mixins.button-reset;

    display: inline-flex;
    flex: none;
    align-items: center;
    justify-content: center;
    min-block-size: px-to-rem(28);
    padding: var(--ui-space-6) var(--ui-space-10);
    overflow: clip;
    border: 0.5px solid var(--ui-color-border-action);
    border-radius: var(--ui-radius-6);
    background: var(--ui-color-bg-white);
    color: var(--ui-color-text-secondary);
    box-shadow: var(--ui-shadow-action);
    text-decoration: none;
    white-space: nowrap;
    cursor: pointer;
    @include typography.text('label-4');

    &:hover {
      background: var(--ui-color-bg-hover);
      box-shadow: var(--ui-shadow-action-hover);
    }

    @include mixins.focus-ring;

    &__label {
      padding-inline: var(--ui-space-4);
    }
  }
}
</style>
