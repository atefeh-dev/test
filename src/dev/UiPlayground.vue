<script setup lang="ts">
import { computed, defineAsyncComponent, ref, type Component } from 'vue'

const demos = import.meta.glob<{ default: Component }>('/src/ui/**/*.demo.vue')
const entries = Object.keys(demos).map((path) => ({
  path,
  name: path.split('/').pop()!.replace('.demo.vue', ''),
}))

const frames = [
  { lang: 'fa', dir: 'rtl', theme: 'light' },
  { lang: 'fa', dir: 'rtl', theme: 'dark' },
  { lang: 'en', dir: 'ltr', theme: 'light' },
  { lang: 'en', dir: 'ltr', theme: 'dark' },
] as const

const selected = ref(entries[0]?.path ?? '')
const current = computed(() => {
  const load = demos[selected.value]
  return load ? defineAsyncComponent(load) : null
})
</script>

<template>
  <main class="playground">
    <label>
      Component
      <select v-model="selected">
        <option v-for="entry in entries" :key="entry.path" :value="entry.path">
          {{ entry.name }}
        </option>
      </select>
    </label>

    <p v-if="!current">Add a <code>*.demo.vue</code> file next to a component in src/ui.</p>

    <div v-else class="playground__grid">
      <section
        v-for="frame in frames"
        :key="`${frame.lang}-${frame.theme}`"
        class="playground__frame"
        :lang="frame.lang"
        :dir="frame.dir"
        :data-theme="frame.theme"
      >
        <h2 dir="ltr">{{ frame.lang }} · {{ frame.dir }} · {{ frame.theme }}</h2>
        <component :is="current" />
      </section>
    </div>
  </main>
</template>

<style scoped>
.playground__grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(20rem, 1fr));
  gap: 1rem;
  margin-block-start: 1rem;
}

.playground__frame {
  padding: 1rem;
  border: 1px solid currentcolor;
}
</style>
