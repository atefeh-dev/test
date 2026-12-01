<script setup lang="ts">
import { computed, defineAsyncComponent, ref, type Component } from 'vue'

const demos = import.meta.glob<{ default: Component }>('/src/ui/**/*.demo.vue')
const entries = Object.keys(demos)
  .map((path) => ({
    path,
    name: path.split('/').pop()!.replace('.demo.vue', ''),
  }))
  .sort((a, b) => a.name.localeCompare(b.name))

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
    <header class="playground__toolbar">
      <div class="playground__intro">
        <p class="playground__eyebrow">DESIGN SYSTEM</p>
        <h1>Component playground</h1>
      </div>
      <label class="playground__selector">
        <span>Component</span>
        <select v-model="selected">
          <option v-for="entry in entries" :key="entry.path" :value="entry.path">
            {{ entry.name }}
          </option>
        </select>
      </label>
    </header>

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
        <header class="playground__frame-header" dir="ltr">
          <span class="playground__language">{{ frame.lang }}</span>
          <span class="playground__badge">{{ frame.dir.toUpperCase() }}</span>
          <span class="playground__badge" :class="`playground__badge--${frame.theme}`">
            <span class="playground__theme-dot"></span>{{ frame.theme }}
          </span>
        </header>
        <div class="playground__stage">
          <component :is="current" />
        </div>
      </section>
    </div>
  </main>
</template>

<style scoped>
.playground {
  min-block-size: 100vh;
  padding: 28px clamp(16px, 2vw, 36px) 40px;
  color: #20242b;
  background: #f3f5f8;
  font-family: Inter, system-ui, sans-serif;
}

.playground__toolbar {
  display: flex;
  align-items: end;
  justify-content: space-between;
  gap: 24px;
  max-inline-size: 1800px;
  margin: 0 auto 24px;
}

.playground__intro h1 {
  margin: 4px 0 0;
  font-size: 22px;
  font-weight: 600;
  letter-spacing: -0.03em;
}

.playground__eyebrow {
  margin: 0;
  color: #7a8492;
  font-size: 10px;
  font-weight: 600;
  letter-spacing: 0.12em;
}

.playground__selector {
  display: grid;
  gap: 6px;
  min-inline-size: 220px;
  color: #687281;
  font-size: 12px;
  font-weight: 500;
}

.playground__selector select {
  min-block-size: 38px;
  padding: 0 34px 0 12px;
  border: 1px solid #d9dee6;
  border-radius: 8px;
  color: #252a33;
  background-color: #fff;
  font: inherit;
  cursor: pointer;
}

.playground__selector select:focus-visible {
  outline: 2px solid #6d65e8;
  outline-offset: 2px;
}

.playground__grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(100%, 340px), 1fr));
  align-items: start;
  gap: 16px;
  max-inline-size: 1800px;
  margin-inline: auto;
}

.playground__frame {
  min-inline-size: 0;
  overflow: hidden;
  border: 1px solid #e0e4ea;
  border-radius: 12px;
  background: #fff;
  box-shadow: 0 2px 8px rgb(24 35 52 / 4%);
}

.playground__frame-header {
  display: flex;
  align-items: center;
  gap: 7px;
  min-block-size: 48px;
  padding: 0 16px;
  border-block-end: 1px solid #edf0f3;
  background: #fff;
}

.playground__language {
  color: #343a45;
  font-size: 12px;
  font-weight: 600;
}

.playground__badge {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  min-block-size: 22px;
  padding: 0 8px;
  border: 1px solid #e5e8ed;
  border-radius: 999px;
  color: #687281;
  background: #f8f9fb;
  font-size: 10px;
  font-weight: 500;
  line-height: 1;
}

.playground__badge--dark {
  color: #d2d7df;
  border-color: #343943;
  background: #252a32;
}

.playground__theme-dot {
  inline-size: 7px;
  block-size: 7px;
  border-radius: 50%;
  background: #e5b341;
}

.playground__badge--dark .playground__theme-dot {
  background: #a8b4d1;
}

.playground__stage {
  display: flex;
  justify-content: center;
  min-block-size: 700px;
  padding: 20px;
  overflow: auto;
  background: #fafbfc;
}

.playground__stage > * {
  flex: none;
}

.playground__frame[data-theme='dark'] .playground__frame-header {
  border-color: #30353e;
  background: #20242b;
}

.playground__frame[data-theme='dark'] .playground__language {
  color: #e4e8ee;
}

.playground__frame[data-theme='dark'] .playground__stage {
  background: #171a20;
}

.playground__frame[data-theme='dark'] {
  border-color: #343943;
  background: #20242b;
  box-shadow: 0 3px 12px rgb(0 0 0 / 12%);
}

@media (max-width: 640px) {
  .playground__toolbar {
    align-items: stretch;
    flex-direction: column;
  }

  .playground__selector {
    inline-size: 100%;
  }

  .playground__stage {
    justify-content: flex-start;
  }
}
</style>
