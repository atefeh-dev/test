<script setup lang="ts">
import { useI18n } from 'vue-i18n'
import type { FormSignature } from '@/modules/form'
import type { SchemaEditor } from '../composables/useSchemaEditor'

defineProps<{ editor: SchemaEditor }>()

const { t } = useI18n()

const TYPES: FormSignature['type'][] = ['field', 'record']
const value = (event: Event) => (event.target as HTMLInputElement | HTMLSelectElement).value
</script>

<template>
  <section>
    <h3>{{ t('form_editor.signatures.title') }}</h3>
    <p v-if="!editor.schema.value.signatures?.length">{{ t('form_editor.signatures.empty') }}</p>

    <div v-for="(signature, index) in editor.schema.value.signatures" :key="index">
      <select
        :value="signature.type"
        @change="editor.patchSignature(index, { type: value($event) as FormSignature['type'] })"
      >
        <option v-for="type in TYPES" :key="type" :value="type">
          {{ t(`form_editor.signatures.types.${type}`) }}
        </option>
      </select>
      <input
        :value="signature.value"
        :placeholder="t('form_editor.item.value')"
        @input="editor.patchSignature(index, { value: value($event) })"
      />
      <input
        :value="signature.label"
        :placeholder="t('form_editor.item.label')"
        @input="editor.patchSignature(index, { label: value($event) })"
      />
      <button type="button" :disabled="index === 0" @click="editor.shiftSignature(index, -1)">
        {{ t('form_editor.move_up') }}
      </button>
      <button
        type="button"
        :disabled="index === (editor.schema.value.signatures?.length ?? 0) - 1"
        @click="editor.shiftSignature(index, 1)"
      >
        {{ t('form_editor.move_down') }}
      </button>
      <button type="button" @click="editor.deleteSignature(index)">
        {{ t('form_editor.remove') }}
      </button>
    </div>

    <button type="button" @click="editor.createSignature({ type: 'field', value: '', label: '' })">
      {{ t('form_editor.signatures.add') }}
    </button>
  </section>
</template>
