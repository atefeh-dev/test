<script setup lang="ts">
import { ref } from 'vue'
import SidebarShowcase from './demo/SidebarShowcase.vue'

const START = 16

// The Business plan is the first one with "Assigned to me". Each press lands one more task, which
// bumps the count and drops a small arrow into the tray icon once.
const tasks = ref(START)
const nudge = ref(0)
const arrive = () => {
  tasks.value += 1
  nudge.value += 1
}
const reset = () => {
  tasks.value = START
}
</script>

<template>
  <div class="sidebar-business-demo">
    <div class="sidebar-business-demo__controls" dir="ltr">
      <button type="button" @click="arrive">Simulate new task</button>
      <button type="button" :disabled="tasks === START" @click="reset">Reset</button>
      <span>Assigned to me: {{ tasks }}</span>
    </div>
    <SidebarShowcase mode="business" :tasks="tasks" :task-nudge="nudge" />
  </div>
</template>

<style lang="scss">
@use '../../styles/functions' as *;

.sidebar-business-demo {
  display: flex;
  flex-direction: column;
  gap: px-to-rem(12);
}

.sidebar-business-demo__controls {
  display: flex;
  align-items: center;
  gap: px-to-rem(8);
  color: var(--ui-color-text-sub);
  font-size: px-to-rem(12);

  button {
    min-block-size: px-to-rem(30);
    padding: 0 px-to-rem(12);
    border: var(--ui-stroke-sm) solid var(--ui-color-stroke-soft);
    border-radius: var(--ui-radius-8);
    background: var(--ui-color-bg-soft);
    color: var(--ui-color-text-strong);
    font: inherit;
    cursor: pointer;

    &:disabled {
      color: var(--ui-color-text-disabled);
      cursor: not-allowed;
    }
  }

  span {
    margin-inline-start: auto;
  }
}
</style>
