<script setup lang="ts">
import { computed, ref, shallowRef } from 'vue'
import { useI18n } from 'vue-i18n'
import type { FormSchema } from '@/modules/form'
import {
  addItem,
  addSection,
  deleteItem,
  deleteSection,
  itemLabel,
  logicFields,
  mentionOptions,
  migrateLogics,
  moveItem,
  moveSection,
  normalizePdfSchema,
  prepareForSave,
  PDF_ITEM_TYPES,
  SIGNATURE_MODES,
  updateItem,
  updateSection,
  type PdfItem,
  type PdfItemType,
  type PdfSchema,
  type PdfSection,
} from '@/modules/template-export'
import ExportContentEditor from './ExportContentEditor.vue'
import PdfLogicEditor from './PdfLogicEditor.vue'

const props = defineProps<{ schema: unknown; formSchema: FormSchema | null }>()
const emit = defineEmits<{ 'update:schema': [schema: PdfSchema] }>()

const { t } = useI18n()

const working = shallowRef<PdfSchema>(
  migrateLogics(normalizePdfSchema(props.schema), props.formSchema),
)
const selectedId = ref<string | null>(working.value.sections[0]?.id ?? null)
const newType = ref<PdfItemType>('text')

const apply = (next: PdfSchema) => {
  working.value = next
  emit('update:schema', prepareForSave(next))
}

const selected = computed(
  () => working.value.sections.find((section) => section.id === selectedId.value) ?? null,
)
const fields = computed(() => logicFields(props.formSchema))
const steps = computed(() => props.formSchema?.steps ?? [])
const signatures = computed(() => props.formSchema?.signatures ?? [])

const text = (event: Event) => (event.target as HTMLInputElement | HTMLTextAreaElement).value
const checked = (event: Event) => (event.target as HTMLInputElement).checked

const createSection = () => {
  const result = addSection(working.value, { title: t('export_pdf.new_section') })
  apply(result.schema)
  selectedId.value = result.section.id
}

const removeSection = (id: string) => {
  if (!window.confirm(t('export_pdf.delete_section_confirm'))) return

  const index = working.value.sections.findIndex((section) => section.id === id)
  const next = deleteSection(working.value, id)
  apply(next)
  if (selectedId.value === id)
    selectedId.value = next.sections[Math.min(index, next.sections.length - 1)]?.id ?? null
}

const patchSection = (changes: Partial<Omit<PdfSection, 'id'>>) =>
  apply(updateSection(working.value, selected.value!.id, changes))
const patchItem = (item: PdfItem, changes: Partial<Omit<PdfItem, 'id'>>) =>
  apply(updateItem(working.value, selected.value!.id, item.id, changes))

const createItem = (afterId?: string) =>
  apply(addItem(working.value, selected.value!.id, newType.value, afterId).schema)
const removeItem = (id: string) => {
  if (window.confirm(t('export_pdf.delete_item_confirm')))
    apply(deleteItem(working.value, selected.value!.id, id))
}

const toggleSignature = (
  signature: { type: 'record' | 'field'; value: string; label: string },
  on: boolean,
) => {
  const rest = (selected.value!.signature_items ?? []).filter(
    (entry) => entry.value !== signature.value,
  )
  patchSection({ signature_items: on ? [...rest, signature] : rest })
}
</script>

<template>
  <div>
    <fieldset>
      <legend>{{ t('export_pdf.pdf_settings') }}</legend>
      <label>
        {{ t('export_pdf.header_content') }}
        <textarea
          name="header_content"
          dir="auto"
          :value="working.headerContent ?? ''"
          @input="apply({ ...working, headerContent: text($event) })"
        />
      </label>
      <label>
        {{ t('export_pdf.footer_content') }}
        <textarea
          name="footer_content"
          dir="auto"
          :value="working.footerContent ?? ''"
          @input="apply({ ...working, footerContent: text($event) })"
        />
      </label>
    </fieldset>

    <section>
      <h2>{{ t('export_pdf.sections') }}</h2>
      <ol>
        <li v-for="(section, index) in working.sections" :key="section.id">
          <button
            type="button"
            :aria-current="section.id === selectedId"
            @click="selectedId = section.id"
          >
            {{ section.title || t('export_pdf.new_section') }}
          </button>
          <button
            type="button"
            :disabled="index === 0"
            @click="apply(moveSection(working, section.id, -1))"
          >
            {{ t('export_pdf.move_up') }}
          </button>
          <button
            type="button"
            :disabled="index === working.sections.length - 1"
            @click="apply(moveSection(working, section.id, 1))"
          >
            {{ t('export_pdf.move_down') }}
          </button>
          <button type="button" @click="removeSection(section.id)">
            {{ t('export_pdf.delete') }}
          </button>
        </li>
      </ol>
      <button type="button" @click="createSection">{{ t('export_pdf.new_section_button') }}</button>
    </section>

    <section v-if="selected">
      <fieldset>
        <legend>{{ t('export_pdf.section_config') }}</legend>
        <label>
          {{ t('export_pdf.section_title') }}
          <input
            name="section_title"
            :value="selected.title"
            @input="patchSection({ title: text($event) })"
          />
        </label>
        <label>
          <input
            type="checkbox"
            name="show_header"
            :checked="selected.show_header"
            @change="patchSection({ show_header: checked($event) })"
          />
          {{ t('export_pdf.show_header') }}
        </label>
        <label v-if="selected.show_header">
          {{ t('export_pdf.header_content') }}
          <textarea
            dir="auto"
            :value="selected.header_content ?? ''"
            @input="patchSection({ header_content: text($event) })"
          />
        </label>
        <label>
          <input
            type="checkbox"
            name="show_footer"
            :checked="selected.show_footer"
            @change="patchSection({ show_footer: checked($event) })"
          />
          {{ t('export_pdf.show_footer') }}
        </label>
        <label v-if="selected.show_footer">
          {{ t('export_pdf.footer_content') }}
          <textarea
            dir="auto"
            :value="selected.footer_content ?? ''"
            @input="patchSection({ footer_content: text($event) })"
          />
        </label>
        <label>
          <input
            type="checkbox"
            name="show_pagination"
            :checked="selected.show_pagination"
            @change="patchSection({ show_pagination: checked($event) })"
          />
          {{ t('export_pdf.show_pagination') }}
        </label>
        <label>
          {{ t('export_pdf.signature_type') }}
          <select
            name="signature_type"
            :value="selected.signature_type"
            @change="patchSection({ signature_type: text($event) as PdfSection['signature_type'] })"
          >
            <option v-for="placement in SIGNATURE_MODES" :key="placement" :value="placement">
              {{ t(`export_pdf.signature_type_${placement}`) }}
            </option>
          </select>
        </label>
        <fieldset v-if="selected.signature_type !== 'none'">
          <legend>{{ t('export_pdf.select_signatures') }}</legend>
          <p v-if="signatures.length === 0">{{ t('export_pdf.no_signatures_available') }}</p>
          <label v-for="signature in signatures" :key="signature.value">
            <input
              type="checkbox"
              :checked="selected.signature_items?.some((entry) => entry.value === signature.value)"
              @change="toggleSignature(signature, checked($event))"
            />
            {{ signature.label }}
          </label>
        </fieldset>
      </fieldset>

      <h2>{{ t('export_pdf.items') }}</h2>
      <p v-if="selected.items.length === 0">{{ t('export_pdf.no_items') }}</p>

      <article v-for="(item, index) in selected.items" :key="item.id">
        <h3>
          {{ t(`export_pdf.item_type_${item.type}`) }}
          <span v-if="itemLabel(selected.items, item.id)">{{
            itemLabel(selected.items, item.id)
          }}</span>
        </h3>
        <button
          type="button"
          :disabled="index === 0"
          @click="apply(moveItem(working, selected.id, item.id, -1))"
        >
          {{ t('export_pdf.move_up') }}
        </button>
        <button
          type="button"
          :disabled="index === selected.items.length - 1"
          @click="apply(moveItem(working, selected.id, item.id, 1))"
        >
          {{ t('export_pdf.move_down') }}
        </button>
        <button type="button" @click="createItem(item.id)">{{ t('export_pdf.add_below') }}</button>
        <button type="button" @click="removeItem(item.id)">{{ t('export_pdf.delete') }}</button>

        <label v-if="item.type === 'clause'">
          {{ t('export_pdf.clause_title') }}
          <input
            name="item_title"
            dir="auto"
            :value="item.title ?? ''"
            @input="patchItem(item, { title: text($event) })"
          />
        </label>
        <label>
          {{ t('export_pdf.related_step') }}
          <select
            :value="item.related_step ?? ''"
            @change="patchItem(item, { related_step: text($event) || undefined })"
          >
            <option value="">{{ t('export_pdf.no_step') }}</option>
            <option v-for="step in steps" :key="step.id" :value="step.id">{{ step.title }}</option>
          </select>
        </label>
        <ExportContentEditor
          :model-value="item.content_html"
          :mentions="mentionOptions(formSchema, item.related_step)"
          :label="t('export_pdf.content')"
          name="item_content"
          @update:model-value="patchItem(item, { content_html: $event })"
        />
        <PdfLogicEditor
          :logics="item.logics ?? []"
          :fields="fields"
          @change="patchItem(item, { logics: $event })"
        />
      </article>

      <label>
        {{ t('export_pdf.item_type') }}
        <select v-model="newType">
          <option v-for="type in PDF_ITEM_TYPES" :key="type" :value="type">
            {{ t(`export_pdf.item_type_${type}`) }}
          </option>
        </select>
      </label>
      <button type="button" @click="createItem()">{{ t('export_pdf.add_item') }}</button>
    </section>
    <p v-else>{{ t('export_pdf.select_section_to_view_items') }}</p>
  </div>
</template>
