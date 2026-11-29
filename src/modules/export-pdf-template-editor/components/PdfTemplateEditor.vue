<script setup lang="ts">
import { computed, ref, shallowRef } from 'vue'
import { useI18n } from 'vue-i18n'
import type { FormSchema } from '@/modules/form'
import {
  addFieldPlacement,
  addSignaturePlacement,
  normalizePdfTemplateSchema,
  pdfSignatureSources,
  pdfVariables,
  prepareTemplateForSave,
  removePlacement,
  resolveFieldId,
  updatePlacement,
  type PdfTemplateSchema,
} from '@/modules/template-export'
import PlacementRow from './PlacementRow.vue'

const props = defineProps<{ schema: unknown; formSchema: FormSchema | null }>()
const emit = defineEmits<{
  'update:schema': [schema: PdfTemplateSchema]
  'update:file': [file: File | null]
}>()

const { t } = useI18n()

const variables = computed(() => pdfVariables(props.formSchema))
const sources = computed(() => pdfSignatureSources(props.formSchema))

const start = normalizePdfTemplateSchema(props.schema)
const working = shallowRef<PdfTemplateSchema>({
  ...start,
  field_placements: start.field_placements.map((placement) => ({
    ...placement,
    field_id: resolveFieldId(variables.value, placement.field_id, placement.field_key),
  })),
})
const file = ref<File | null>(null)
const fieldChoice = ref('')
const signatureChoice = ref('')

const pages = computed(() => working.value.source_pdf?.page_count)
const persisted = computed(() => Boolean(working.value.source_pdf?.path))

const publish = () => emit('update:schema', prepareTemplateForSave(working.value, file.value))

const apply = (next: PdfTemplateSchema) => {
  working.value = next
  publish()
}

const chooseFile = (event: Event) => {
  file.value = (event.target as HTMLInputElement).files?.[0] ?? null
  emit('update:file', file.value)
  publish()
}

const addField = () => {
  const variable = variables.value.find((candidate) => candidate.id === fieldChoice.value)

  fieldChoice.value = ''
  if (variable) apply(addFieldPlacement(working.value, variable).schema)
}

const addSignature = () => {
  const source = sources.value.find((candidate) => candidate.id === signatureChoice.value)

  signatureChoice.value = ''
  if (source) apply(addSignaturePlacement(working.value, source).schema)
}

const fieldLabel = (fieldId: string, key?: string) =>
  variables.value.find((variable) => variable.id === fieldId)?.label ?? key ?? fieldId
</script>

<template>
  <div>
    <fieldset>
      <legend>{{ t('export_pdf_template.source_pdf') }}</legend>
      <p v-if="persisted">
        {{ working.source_pdf?.original_name }}
        <span v-if="pages">({{ t('export_pdf_template.pages', { count: pages }) }})</span>
      </p>
      <template v-else>
        <input type="file" name="source_pdf" accept="application/pdf" @change="chooseFile" />
        <p v-if="file">{{ file.name }}</p>
        <p v-else>{{ t('export_pdf_template.no_file') }}</p>
      </template>
    </fieldset>

    <section>
      <h2>{{ t('export_pdf_template.fields') }}</h2>
      <p v-if="working.field_placements.length === 0">
        {{ t('export_pdf_template.no_placements') }}
      </p>
      <PlacementRow
        v-for="placement in working.field_placements"
        :key="placement.id"
        kind="field"
        :placement="placement"
        :label="fieldLabel(placement.field_id, placement.field_key)"
        :pages="pages"
        @change="apply(updatePlacement(working, placement.id, $event))"
        @remove="apply(removePlacement(working, placement.id))"
      />
      <label>
        {{ t('export_pdf_template.select_field') }}
        <select v-model="fieldChoice" name="field_choice">
          <option value="">{{ t('export_pdf_template.choose') }}</option>
          <option v-for="variable in variables" :key="variable.id" :value="variable.id">
            {{ variable.label }}
          </option>
        </select>
      </label>
      <button type="button" :disabled="!fieldChoice" @click="addField">
        {{ t('export_pdf_template.add_field') }}
      </button>
    </section>

    <section>
      <h2>{{ t('export_pdf_template.signatures') }}</h2>
      <p v-if="working.signature_placements.length === 0">
        {{ t('export_pdf_template.no_placements') }}
      </p>
      <PlacementRow
        v-for="placement in working.signature_placements"
        :key="placement.id"
        kind="signature"
        :placement="placement"
        :label="placement.signature_label || placement.signature_value"
        :pages="pages"
        @change="apply(updatePlacement(working, placement.id, $event))"
        @remove="apply(removePlacement(working, placement.id))"
      />
      <label>
        {{ t('export_pdf_template.select_signature') }}
        <select v-model="signatureChoice" name="signature_choice">
          <option value="">{{ t('export_pdf_template.choose') }}</option>
          <option v-for="source in sources" :key="source.id" :value="source.id">
            {{ source.label }}
          </option>
        </select>
      </label>
      <button type="button" :disabled="!signatureChoice" @click="addSignature">
        {{ t('export_pdf_template.add_signature') }}
      </button>
    </section>
  </div>
</template>
