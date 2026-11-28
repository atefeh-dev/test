<script setup lang="ts">
import { computed, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import {
  updateSchema,
  type DynamicListWithFields,
  type FieldSchema,
  type FieldType,
  type ListDisplay,
  type ListItem,
} from '@/modules/dynamic-list'

const props = defineProps<{
  type: FieldType
  modelValue: FieldSchema | null
  lists: DynamicListWithFields[]
}>()
const emit = defineEmits<{ 'update:modelValue': [value: FieldSchema | null] }>()

const { t } = useI18n()

const FLAGS = ['required', 'multiple', 'is_column', 'is_label'] as const
const NUMBERS: Partial<Record<FieldType, Array<keyof FieldSchema>>> = {
  text: ['minlength', 'maxlength'],
  note: ['minlength', 'maxlength', 'rows_count'],
  number: ['min', 'max'],
}
const DISPLAYS: ListDisplay[] = ['dropdown', 'checkbox', 'radio']

const schema = computed<FieldSchema>(() => props.modelValue ?? {})
const numbers = computed(() => NUMBERS[props.type] ?? [])
const items = computed(() => schema.value.items ?? [])
const source = ref<'dynamic_list' | 'manual'>(
  schema.value.items?.length && !schema.value.dynamic_list_id ? 'manual' : 'dynamic_list',
)

const set = (key: keyof FieldSchema, value: unknown) =>
  emit('update:modelValue', updateSchema(props.modelValue, key, value))

const numberValue = (event: Event) => {
  const raw = (event.target as HTMLInputElement).value
  return raw === '' ? null : Number(raw)
}

const chooseSource = (next: 'dynamic_list' | 'manual') => {
  source.value = next
  set(next === 'manual' ? 'dynamic_list_id' : 'items', null)
}

const setItems = (next: ListItem[]) => set('items', next.length > 0 ? next : null)
const addItem = () => setItems([...items.value, { value: '', label: '' }])
const removeItem = (index: number) => setItems(items.value.filter((_, i) => i !== index))
const editItem = (index: number, patch: Partial<ListItem>) =>
  setItems(items.value.map((item, i) => (i === index ? { ...item, ...patch } : item)))
</script>

<template>
  <fieldset>
    <legend>{{ t('dynamic_list_admin.field.schema.title') }}</legend>

    <label v-for="flag in FLAGS" :key="flag">
      <input
        type="checkbox"
        :checked="schema[flag] === true"
        @change="set(flag, ($event.target as HTMLInputElement).checked)"
      />
      {{ t(`dynamic_list_admin.field.schema.${flag}`) }}
    </label>

    <label v-for="key in numbers" :key="key">
      {{ t(`dynamic_list_admin.field.schema.${key}`) }}
      <input type="number" :value="schema[key] ?? ''" @input="set(key, numberValue($event))" />
    </label>

    <label v-if="type === 'number'">
      <input
        type="checkbox"
        :checked="schema.is_integer === true"
        @change="set('is_integer', ($event.target as HTMLInputElement).checked)"
      />
      {{ t('dynamic_list_admin.field.schema.is_integer') }}
    </label>

    <template v-if="type === 'list'">
      <label>
        {{ t('dynamic_list_admin.field.schema.list_type') }}
        <select
          :value="schema.type ?? ''"
          @change="set('type', ($event.target as HTMLSelectElement).value)"
        >
          <option value="">{{ t('dynamic_list_admin.field.schema.select_list_type') }}</option>
          <option v-for="display in DISPLAYS" :key="display" :value="display">
            {{ t(`dynamic_list_admin.field.schema.list_type_${display}`) }}
          </option>
        </select>
      </label>

      <label>
        {{ t('dynamic_list_admin.field.schema.items_source') }}
        <select
          :value="source"
          @change="
            chooseSource(($event.target as HTMLSelectElement).value as 'dynamic_list' | 'manual')
          "
        >
          <option value="dynamic_list">
            {{ t('dynamic_list_admin.field.schema.items_source_dynamic_list') }}
          </option>
          <option value="manual">
            {{ t('dynamic_list_admin.field.schema.items_source_manual') }}
          </option>
        </select>
      </label>

      <label v-if="source === 'dynamic_list'">
        {{ t('dynamic_list_admin.field.schema.dynamic_list_id') }}
        <select
          :value="schema.dynamic_list_id ?? ''"
          @change="set('dynamic_list_id', ($event.target as HTMLSelectElement).value)"
        >
          <option value="">
            {{ t('dynamic_list_admin.field.schema.dynamic_list_id_placeholder') }}
          </option>
          <option v-for="list in lists" :key="list.id" :value="list.id">{{ list.name }}</option>
        </select>
      </label>

      <div v-else>
        <p v-if="items.length === 0">{{ t('dynamic_list_admin.field.schema.no_items') }}</p>
        <div v-for="(item, index) in items" :key="index">
          <input
            :value="item.value"
            :placeholder="t('dynamic_list_admin.field.schema.item_value_placeholder')"
            @input="editItem(index, { value: ($event.target as HTMLInputElement).value })"
          />
          <input
            :value="item.label"
            :placeholder="t('dynamic_list_admin.field.schema.item_label_placeholder')"
            @input="editItem(index, { label: ($event.target as HTMLInputElement).value })"
          />
          <button type="button" @click="removeItem(index)">{{ t('button.delete') }}</button>
        </div>
        <button type="button" @click="addItem">
          {{ t('dynamic_list_admin.field.schema.add_item') }}
        </button>
      </div>
    </template>
  </fieldset>
</template>
