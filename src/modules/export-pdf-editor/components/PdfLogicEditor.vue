<script setup lang="ts">
import { useI18n } from 'vue-i18n'
import { newLogic, type LogicField, type PdfLogic } from '@/modules/template-export'

const props = defineProps<{ logics: PdfLogic[]; fields: LogicField[] }>()
const emit = defineEmits<{ change: [logics: PdfLogic[]] }>()

const { t } = useI18n()

const ACTIONS: PdfLogic['action'][] = ['show', 'hide']

const patch = (id: string, changes: Partial<PdfLogic>) =>
  emit(
    'change',
    props.logics.map((logic) => (logic.id === id ? { ...logic, ...changes } : logic)),
  )

const retarget = (logic: PdfLogic, target: string) =>
  patch(logic.id, {
    target,
    target_type: props.fields.find((field) => field.id === target)?.type,
    value: '',
  })

const typeOf = (logic: PdfLogic) => props.fields.find((field) => field.id === logic.target)?.type
const value = (event: Event) => (event.target as HTMLInputElement | HTMLSelectElement).value
</script>

<template>
  <fieldset>
    <legend>{{ t('export_pdf.logic.conditional_logic') }}</legend>
    <p v-if="logics.length === 0">{{ t('export_pdf.logic.no_logics_defined') }}</p>

    <div v-for="logic in logics" :key="logic.id">
      <select
        :value="logic.action"
        @change="patch(logic.id, { action: value($event) as PdfLogic['action'] })"
      >
        <option v-for="action in ACTIONS" :key="action" :value="action">
          {{ t(`export_pdf.logic.${action}`) }}
        </option>
      </select>
      <select :value="logic.target" @change="retarget(logic, value($event))">
        <option value="">{{ t('export_pdf.logic.target') }}</option>
        <option v-for="field in fields" :key="field.id" :value="field.id">{{ field.label }}</option>
      </select>
      <select
        v-if="typeOf(logic) === 'checkbox'"
        :value="logic.value"
        @change="patch(logic.id, { value: value($event) })"
      >
        <option value="">{{ t('export_pdf.logic.value') }}</option>
        <option value="1">{{ t('export_pdf.logic.checked') }}</option>
        <option value="0">{{ t('export_pdf.logic.unchecked') }}</option>
      </select>
      <input
        v-else
        :value="logic.value"
        :placeholder="t('export_pdf.logic.value')"
        @input="patch(logic.id, { value: value($event) })"
      />
      <button
        type="button"
        @click="
          emit(
            'change',
            logics.filter((entry) => entry.id !== logic.id),
          )
        "
      >
        {{ t('export_pdf.logic.remove') }}
      </button>
    </div>

    <button type="button" @click="emit('change', [...logics, newLogic()])">
      {{ t('export_pdf.logic.add_logic') }}
    </button>
  </fieldset>
</template>
