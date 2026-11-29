<script setup lang="ts">
import { useI18n } from 'vue-i18n'
import type { FieldPlacement, SignaturePlacement, TextAlign } from '@/modules/template-export'

defineProps<{
  placement: FieldPlacement | SignaturePlacement
  label: string
  kind: 'field' | 'signature'
  pages?: number
}>()
const emit = defineEmits<{ change: [patch: Record<string, unknown>]; remove: [] }>()

const { t } = useI18n()

const ALIGNS: TextAlign[] = ['left', 'center', 'right', 'justify']

const percent = (fraction: number | undefined) => Math.round((fraction ?? 0) * 1000) / 10
const read = (event: Event) => Number((event.target as HTMLInputElement).value)
const readFraction = (event: Event) => read(event) / 100

const toggleBackground = (event: Event) =>
  emit('change', {
    background_color: (event.target as HTMLInputElement).checked ? '#ffffff' : null,
  })
</script>

<template>
  <fieldset>
    <legend>{{ label }}</legend>
    <label>
      {{ t('export_pdf_template.page') }}
      <input
        type="number"
        name="page"
        min="1"
        :max="pages"
        :value="placement.page"
        @input="emit('change', { page: read($event) })"
      />
    </label>
    <label>
      {{ t('export_pdf_template.x') }}
      <input
        type="number"
        name="x"
        min="0"
        max="100"
        step="0.1"
        :value="percent(placement.x)"
        @input="emit('change', { x: readFraction($event) })"
      />
    </label>
    <label>
      {{ t('export_pdf_template.y') }}
      <input
        type="number"
        name="y"
        min="0"
        max="100"
        step="0.1"
        :value="percent(placement.y)"
        @input="emit('change', { y: readFraction($event) })"
      />
    </label>
    <label>
      {{ t('export_pdf_template.width') }}
      <input
        type="number"
        name="width"
        min="2"
        max="100"
        step="0.1"
        :value="percent(placement.width)"
        @input="emit('change', { width: readFraction($event) })"
      />
    </label>
    <label>
      {{ t('export_pdf_template.font_size') }}
      <input
        type="number"
        name="font_size"
        min="8"
        max="72"
        :value="placement.font_size"
        @input="emit('change', { font_size: read($event) })"
      />
    </label>
    <label v-if="kind === 'field'">
      {{ t('export_pdf_template.align') }}
      <select
        name="text_align"
        :value="(placement as FieldPlacement).text_align ?? 'left'"
        @change="emit('change', { text_align: ($event.target as HTMLSelectElement).value })"
      >
        <option v-for="align in ALIGNS" :key="align" :value="align">
          {{ t(`export_pdf_template.aligns.${align}`) }}
        </option>
      </select>
    </label>
    <label>
      <input
        type="checkbox"
        name="has_background"
        :checked="Boolean(placement.background_color)"
        @change="toggleBackground"
      />
      {{ t('export_pdf_template.background') }}
    </label>
    <input
      v-if="placement.background_color"
      type="color"
      name="background_color"
      :value="placement.background_color"
      @input="emit('change', { background_color: ($event.target as HTMLInputElement).value })"
    />
    <button type="button" @click="emit('remove')">{{ t('export_pdf_template.remove') }}</button>
  </fieldset>
</template>
