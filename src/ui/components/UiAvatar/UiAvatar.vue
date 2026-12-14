<script setup lang="ts">
import { computed } from 'vue'

const props = withDefaults(
  defineProps<{
    /** The picture. Without one, the initials of `name` are drawn in its place. */
    src?: string
    /** Whose avatar it is; its initials stand in for a missing picture. */
    name?: string
    /** Empty for a decorative avatar (the default). */
    alt?: string
    /** A named size from the design tokens, or a pixel value for one-off cases. */
    size?: number | 'small' | 'compact' | 'medium' | 'large'
  }>(),
  { alt: '', size: 'small', src: undefined, name: '' },
)

const sizeValue = computed(() =>
  typeof props.size === 'number' ? `${props.size}px` : `var(--ui-avatar-size-${props.size})`,
)

// The first letter of the first two words, so "Ali Hariri" is "AH".
const initials = computed(() =>
  props.name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((word) => Array.from(word)[0]!.toLocaleUpperCase())
    .join(''),
)
</script>

<template>
  <img
    v-if="src"
    class="ui-avatar"
    :src="src"
    :alt="alt"
    :style="{ '--ui-avatar-size': sizeValue }"
  />
  <span
    v-else
    class="ui-avatar ui-avatar--initials"
    :role="alt ? 'img' : undefined"
    :aria-label="alt || undefined"
    :aria-hidden="alt ? undefined : 'true'"
    :style="{ '--ui-avatar-size': sizeValue }"
  >
    {{ initials }}
  </span>
</template>

<style lang="scss">
@layer ui.components {
  .ui-avatar {
    display: block;
    flex: none;
    inline-size: var(--ui-avatar-size);
    block-size: var(--ui-avatar-size);
    border-radius: var(--ui-radius-4);
    object-fit: cover;

    // The stand-in for a missing picture: the initials, in the soft fill, scaled to the avatar.
    &--initials {
      display: flex;
      align-items: center;
      justify-content: center;
      background: var(--ui-color-bg-soft);
      color: var(--ui-color-text-sub);
      font-size: calc(var(--ui-avatar-size) * 0.45);
      font-weight: 500;
      line-height: 1;
      text-transform: uppercase;
      user-select: none;
    }
  }
}
</style>
