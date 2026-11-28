<script setup lang="ts">
import { computed, onMounted } from 'vue'
import { useI18n } from 'vue-i18n'
import { useDynamicListStore } from '@/modules/dynamic-list'
import type { FormItem, ListDisplay } from '@/modules/form'
import type { SchemaEditor } from '../composables/useSchemaEditor'

const props = defineProps<{ editor: SchemaEditor; item: FormItem }>()

const { t } = useI18n()
const lists = useDynamicListStore()

const DISPLAYS: ListDisplay[] = ['dropdown', 'radio', 'checkbox']

const meta = computed<Record<string, unknown>>(() => ({ ...props.item.meta }))
const issues = computed(() => props.editor.issuesFor(props.item.id))
const listItems = computed(() => (props.item.type === 'list' ? (props.item.meta?.items ?? []) : []))
const selectedList = computed(() =>
  props.item.type === 'dynamic_list' ? lists.byId(props.item.meta?.dynamic_list_id ?? '') : null,
)
const selectedFields = computed(() =>
  props.item.type === 'dynamic_list' ? (props.item.meta?.fields ?? []) : [],
)

const patch = (changes: Partial<Omit<FormItem, 'id'>>) =>
  props.editor.patchItem(props.item.id, changes)

const setMeta = (key: string, value: unknown) => {
  const next = { ...meta.value }

  if (value === undefined || value === null || value === '' || value === false) delete next[key]
  else next[key] = value

  patch({ meta: Object.keys(next).length > 0 ? next : undefined } as never)
}

const text = (event: Event) => (event.target as HTMLInputElement).value
const number = (event: Event) => {
  const raw = text(event)
  return raw === '' ? undefined : Number(raw)
}
const checked = (event: Event) => (event.target as HTMLInputElement).checked

const setListItems = (next: Array<{ value: string; label: string }>) =>
  setMeta('items', next.length > 0 ? next : undefined)
const editListItem = (index: number, changes: Partial<{ value: string; label: string }>) =>
  setListItems(
    listItems.value.map((entry, position) =>
      position === index ? { ...entry, ...changes } : entry,
    ),
  )

const setDynamicList = (id: string) => {
  const next = { ...meta.value }

  delete next.fields
  if (id) next.dynamic_list_id = id
  else delete next.dynamic_list_id

  patch({ meta: Object.keys(next).length > 0 ? next : undefined } as never)
}

const toggleField = (field: { id: string; name: string; key: string }, on: boolean) => {
  const without = selectedFields.value.filter((entry) => entry.id !== field.id)
  setMeta(
    'fields',
    on ? [...without, { id: field.id, label: field.name, key: field.key }] : without,
  )
}

onMounted(() => void lists.ensure().catch(() => undefined))
</script>

<template>
  <fieldset>
    <label>
      {{ t('form_editor.item.title') }}
      <input :value="item.title" name="title" @input="patch({ title: text($event) })" />
    </label>
    <label>
      {{ t('form_editor.item.key') }}
      <input :value="item.key" name="key" @input="patch({ key: text($event) })" />
    </label>
    <label>
      <input
        type="checkbox"
        :checked="item.meta?.required === true"
        @change="setMeta('required', checked($event))"
      />
      {{ t('form_editor.item.required') }}
    </label>
    <label>
      <input
        type="checkbox"
        :checked="item.readonly === true"
        @change="patch({ readonly: checked($event) })"
      />
      {{ t('form_editor.item.readonly') }}
    </label>
    <label>
      <input
        type="checkbox"
        :checked="item.hide === true"
        @change="patch({ hide: checked($event) })"
      />
      {{ t('form_editor.item.hide_by_default') }}
    </label>

    <template v-if="item.type === 'text' || item.type === 'note'">
      <label v-if="item.type === 'text'">
        <input
          type="checkbox"
          :checked="item.meta?.textarea === true"
          @change="setMeta('textarea', checked($event))"
        />
        {{ t('form_editor.item.textarea') }}
      </label>
      <label>
        {{ t('form_editor.item.min_length') }}
        <input
          type="number"
          name="minlength"
          :value="item.meta?.minlength ?? ''"
          @input="setMeta('minlength', number($event))"
        />
      </label>
      <label>
        {{ t('form_editor.item.max_length') }}
        <input
          type="number"
          name="maxlength"
          :value="item.meta?.maxlength ?? ''"
          @input="setMeta('maxlength', number($event))"
        />
      </label>
    </template>

    <template v-if="item.type === 'number'">
      <label>
        {{ t('form_editor.item.min_value') }}
        <input
          type="number"
          name="min"
          :value="item.meta?.min ?? ''"
          @input="setMeta('min', number($event))"
        />
      </label>
      <label>
        {{ t('form_editor.item.max_value') }}
        <input
          type="number"
          name="max"
          :value="item.meta?.max ?? ''"
          @input="setMeta('max', number($event))"
        />
      </label>
    </template>

    <template v-if="item.type === 'list'">
      <label>
        {{ t('form_editor.item.display_type') }}
        <select :value="item.meta?.type ?? 'dropdown'" @change="setMeta('type', text($event))">
          <option v-for="display in DISPLAYS" :key="display" :value="display">
            {{ t(`form_editor.item.display_types.${display}`) }}
          </option>
        </select>
      </label>
      <fieldset>
        <legend>{{ t('form_editor.item.list_items') }}</legend>
        <div v-for="(entry, index) in listItems" :key="index">
          <input
            :value="entry.value"
            :placeholder="t('form_editor.item.value')"
            @input="editListItem(index, { value: text($event) })"
          />
          <input
            :value="entry.label"
            :placeholder="t('form_editor.item.label')"
            @input="editListItem(index, { label: text($event) })"
          />
          <button
            type="button"
            @click="setListItems(listItems.filter((_, position) => position !== index))"
          >
            {{ t('form_editor.remove') }}
          </button>
        </div>
        <button type="button" @click="setListItems([...listItems, { value: '', label: '' }])">
          {{ t('form_editor.item.add_list_item') }}
        </button>
      </fieldset>
    </template>

    <template v-if="item.type === 'dynamic_list'">
      <label>
        {{ t('form_editor.item.dynamic_list') }}
        <select :value="item.meta?.dynamic_list_id ?? ''" @change="setDynamicList(text($event))">
          <option value="">{{ t('form_editor.item.select_dynamic_list') }}</option>
          <option v-for="list in lists.activeLists" :key="list.id" :value="list.id">
            {{ list.name }}
          </option>
        </select>
      </label>
      <fieldset v-if="selectedList">
        <legend>{{ t('form_editor.item.select_fields') }}</legend>
        <label v-for="field in selectedList.fields" :key="field.id">
          <input
            type="checkbox"
            :checked="selectedFields.some((entry) => entry.id === field.id)"
            @change="toggleField(field, checked($event))"
          />
          {{ field.name }}
        </label>
      </fieldset>
    </template>

    <p v-for="issue in issues" :key="issue.code" role="alert">
      {{ t(`form_editor.issues.${issue.code}`) }}
    </p>
  </fieldset>
</template>
