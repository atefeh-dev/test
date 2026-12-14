<script setup lang="ts">
import UiMediaItem from './UiMediaItem.vue'

// A plain gradient stands in for the photo, so the demo needs no asset.
const IMAGE =
  "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='280' height='200'><defs><linearGradient id='g' x1='0' y1='0' x2='1' y2='1'><stop offset='0' stop-color='%23d8c3b0'/><stop offset='1' stop-color='%238a8f98'/></linearGradient></defs><rect width='280' height='200' fill='url(%23g)'/></svg>"
</script>

<template>
  <!-- Drawn at the Figma frame: the item is 446px wide. Hover an item to see its play icon. -->
  <div class="media-item-demo">
    <UiMediaItem
      :image="IMAGE"
      eyebrow="How to videos"
      title="How to create a new document"
      description="Here we’ll show how to choose a template and create a document based on it."
    />
    <UiMediaItem
      :image="IMAGE"
      href="#video"
      eyebrow="How to videos"
      title="How to create a document"
      description="Here you can see how to create a document from templates."
    />
  </div>
</template>

<style lang="scss">
@use '../../styles/functions' as *;

.media-item-demo {
  display: flex;
  flex-direction: column;
  gap: var(--ui-space-24);
  inline-size: px-to-rem(446);
  max-inline-size: 100%;
}
</style>
