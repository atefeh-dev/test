<script setup lang="ts">
import { UiSidebarFooter } from '..'
import logo from './doclast-logo.svg'
</script>

<template>
  <UiSidebarFooter>
    <template #brand>
      <img class="brand-footer__logo" :src="logo" alt="Doclast" width="66" height="16" />
    </template>
    version 1.3
  </UiSidebarFooter>
</template>

<style>
/* The exported logo is 16 px tall, the design frame 15 px: keep the frame height. */
.brand-footer__logo {
  display: block;
  margin-block: 1px -1px;
}
</style>
