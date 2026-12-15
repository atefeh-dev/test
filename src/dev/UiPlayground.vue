<script setup lang="ts">
import { computed, defineAsyncComponent, ref, type Component } from 'vue'
import { vLocalizeFa } from './persianDemoText'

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
        <div v-localize-fa="frame.lang" class="playground__stage">
          <component :is="current" />
        </div>
      </section>
    </div>
  </main>
</template>

<style lang="scss" scoped>
@use '../ui/styles/functions' as *;
.playground {
  min-block-size: 100vh;
  padding: px-to-rem(28) clamp(px-to-rem(16), 2vw, px-to-rem(36)) px-to-rem(40);
  color: #20242b;
  background: #f3f5f8;
  font-family: Inter, system-ui, sans-serif;
}

.playground__toolbar {
  display: flex;
  align-items: end;
  justify-content: space-between;
  gap: px-to-rem(24);
  max-inline-size: px-to-rem(1800);
  margin: 0 auto px-to-rem(24);
}

.playground__intro h1 {
  margin: px-to-rem(4) 0 0;
  font-size: px-to-rem(22);
  font-weight: 600;
  letter-spacing: -0.03em;
}

.playground__eyebrow {
  margin: 0;
  color: #7a8492;
  font-size: px-to-rem(10);
  font-weight: 600;
  letter-spacing: 0.12em;
}

.playground__selector {
  display: grid;
  gap: px-to-rem(6);
  min-inline-size: px-to-rem(220);
  color: #687281;
  font-size: px-to-rem(12);
  font-weight: 500;
}

.playground__selector select {
  min-block-size: px-to-rem(38);
  padding: 0 px-to-rem(34) 0 px-to-rem(12);
  border: 1px solid #d9dee6;
  border-radius: px-to-rem(8);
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
  grid-template-columns: repeat(auto-fit, minmax(min(100%, px-to-rem(340)), 1fr));
  align-items: start;
  gap: px-to-rem(16);
  max-inline-size: px-to-rem(1800);
  margin-inline: auto;
}

.playground__frame {
  min-inline-size: 0;
  overflow: hidden;
  border: 1px solid #e0e4ea;
  border-radius: px-to-rem(12);
  background: #fff;
  box-shadow: 0 2px 8px rgb(24 35 52 / 4%);
}

.playground__frame-header {
  display: flex;
  align-items: center;
  gap: px-to-rem(7);
  min-block-size: px-to-rem(48);
  padding: 0 px-to-rem(16);
  border-block-end: 1px solid #edf0f3;
  background: #fff;
}

.playground__language {
  color: #343a45;
  font-size: px-to-rem(12);
  font-weight: 600;
}

.playground__badge {
  display: inline-flex;
  align-items: center;
  gap: px-to-rem(5);
  min-block-size: px-to-rem(22);
  padding: 0 px-to-rem(8);
  border: 1px solid #e5e8ed;
  border-radius: 999px;
  color: #687281;
  background: #f8f9fb;
  font-size: px-to-rem(10);
  font-weight: 500;
  line-height: 1;
}

.playground__badge--dark {
  color: #d2d7df;
  border-color: #343943;
  background: #252a32;
}

.playground__theme-dot {
  inline-size: px-to-rem(7);
  block-size: px-to-rem(7);
  border-radius: 50%;
  background: #e5b341;
}

.playground__badge--dark .playground__theme-dot {
  background: #a8b4d1;
}

.playground__stage {
  display: flex;
  justify-content: center;
  min-block-size: px-to-rem(700);
  padding: px-to-rem(20);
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

@media (max-width: #{px-to-rem(640)}) {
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
