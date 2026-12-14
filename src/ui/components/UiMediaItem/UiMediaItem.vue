<script setup lang="ts">
import { useAttrs, type Component } from 'vue'
import { UiIcon } from '../UiIcon'

// The thumbnail's size is set on the `img` too, so the browser reserves its space before it loads.
const WIDTH = 140
const HEIGHT = 100

const props = defineProps<{
  /** Element or component to render, for example a router link. Defaults to `a` with an `href`, else `div`. */
  as?: string | Component
  image: string
  /** Empty by default: the title says what the thumbnail shows. */
  imageAlt?: string
  eyebrow?: string
  title: string
  description?: string
}>()

defineOptions({ inheritAttrs: false })

// `attrs` is not reactive, so this is a function (re-read on every render), not a computed.
const attrs = useAttrs()
const tag = () => props.as ?? (attrs.href ? 'a' : 'div')
</script>

<template>
  <component :is="tag()" v-bind="attrs" class="ui-media-item">
    <span class="ui-media-item__thumbnail">
      <img
        class="ui-media-item__image"
        :src="image"
        :alt="imageAlt ?? ''"
        :width="WIDTH"
        :height="HEIGHT"
        loading="lazy"
        decoding="async"
      />
      <UiIcon class="ui-media-item__play" name="play" :size="32" weight="fill" />
    </span>
    <span class="ui-media-item__text">
      <span v-if="eyebrow" class="ui-media-item__eyebrow">{{ eyebrow }}</span>
      <h3 class="ui-media-item__title">{{ title }}</h3>
      <span v-if="description" class="ui-media-item__description">{{ description }}</span>
    </span>
  </component>
</template>

<style lang="scss">
@use '../../styles/functions' as *;
@use '../../styles/mixins';
@use '../../styles/typography';

@layer ui.components {
  // Figma "HowTo": a 140 by 100 thumbnail with a 12px radius, 25px from the text, which is
  // centered against it. The eyebrow is the strong color at 48% opacity.
  .ui-media-item {
    display: flex;
    align-items: center;
    gap: px-to-rem(25);
    min-inline-size: 0;
    color: inherit;
    text-decoration: none;

    @include mixins.focus-ring;

    &__thumbnail {
      position: relative;
      display: block;
      flex: none;
      inline-size: px-to-rem(140);
      block-size: px-to-rem(100);
      overflow: clip;
      border-radius: var(--ui-radius-12);
    }

    &__image {
      display: block;
      inline-size: 100%;
      block-size: 100%;
      object-fit: cover;
    }

    // Part of the thumbnail, not a variant of the item: it is drawn white at its center while the
    // pointer is over the item or the keyboard is on it, and is invisible otherwise. A video's play
    // icon does not mirror in right-to-left.
    &__play {
      position: absolute;
      inset-block-start: 50%;
      inset-inline-start: 50%;
      translate: -50% -50%;
      color: var(--ui-color-bg-white);
      opacity: 0;
      pointer-events: none;
      transition: opacity var(--ui-motion-duration-fast) ease;

      @media (prefers-reduced-motion: reduce) {
        transition-duration: var(--ui-motion-duration-reduced);
      }
    }

    &:is(:hover, :focus-visible) &__play {
      opacity: 1;
    }

    [dir='rtl'] &__play {
      translate: 50% -50%;
    }

    &__text {
      display: flex;
      flex: 1 1 0;
      flex-direction: column;
      justify-content: center;
      gap: var(--ui-space-2);
      min-inline-size: 0;
    }

    &__eyebrow {
      color: var(--ui-color-text-strong);
      opacity: 0.48;
      @include typography.text('label-small');
    }

    &__title {
      margin: 0;
      color: var(--ui-color-text-strong);
      @include typography.text('label-medium');
    }

    &__description {
      color: var(--ui-color-text-sub);
      @include typography.text('paragraph-small');
    }
  }
}
</style>
