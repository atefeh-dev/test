<script setup lang="ts">
import wavingHand from '../assets/waving-hand.png'

defineProps<{
  /** "Welcome," in the language of the page, or "Welcome" when the user has no name yet. */
  greeting: string
  name: string
  lead: string
}>()

// The emoji's size is set on the `img` too, so the browser reserves its space.
const EMOJI = 20
</script>

<template>
  <div class="start-here-welcome">
    <h1 class="start-here-welcome__heading">
      <span class="start-here-welcome__greeting">{{ greeting }}</span>
      <span v-if="name" class="start-here-welcome__name" dir="auto">{{ name }}</span>
      <img
        class="start-here-welcome__emoji"
        :src="wavingHand"
        :width="EMOJI"
        :height="EMOJI"
        alt=""
      />
    </h1>
    <p class="start-here-welcome__lead">{{ lead }}</p>
  </div>
</template>

<style lang="scss" scoped>
@use '@/ui/styles/functions' as *;
@use '@/ui/styles/typography';

// Figma "Welcome": the heading and the lead are 10px apart in a column that is 500px wide.
.start-here-welcome {
  display: flex;
  flex-direction: column;
  gap: var(--ui-space-10);
  max-inline-size: px-to-rem(500);

  &__heading {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: var(--ui-space-4);
    margin: 0;
    @include typography.text('title-h5');
  }

  &__greeting {
    color: var(--ui-color-text-sub);
    white-space: nowrap;
  }

  // A long name wraps to its own line rather than running off a narrow screen.
  &__name {
    color: var(--ui-color-text-strong);
    overflow-wrap: anywhere;
  }

  &__emoji {
    display: block;
    flex: none;
  }

  &__lead {
    margin: 0;
    color: var(--ui-color-text-strong);
    @include typography.text('paragraph-large');
  }
}
</style>
