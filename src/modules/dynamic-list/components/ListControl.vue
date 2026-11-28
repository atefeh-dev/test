<script setup lang="ts">
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import { useListOptions } from '../composables/useListOptions'
import { fieldSchema, holdsMany, listDisplay } from '../fields'
import type { DynamicListField, ListItem } from '../types'

const props = defineProps<{
  field: DynamicListField
  modelValue: unknown
  disabled?: boolean
  name?: string
}>()
const emit = defineEmits<{ 'update:modelValue': [value: unknown] }>()

const { t } = useI18n()
const { options, loading } = useListOptions(() => props.field)

const display = computed(() => listDisplay(props.field))
const many = computed(() => holdsMany(props.field))
const required = computed(() => fieldSchema(props.field).required === true)
const selected = computed(() =>
  (Array.isArray(props.modelValue) ? props.modelValue : [props.modelValue])
    .filter((value) => value !== null && value !== undefined)
    .map(String),
)

const find = (key: string): ListItem | undefined =>
  options.value.find((option) => String(option.value) === key)

const isSelected = (option: ListItem) => selected.value.includes(String(option.value))

const emitKeys = (keys: string[]) => {
  const values = keys.flatMap((key) => find(key)?.value ?? [])
  emit('update:modelValue', many.value ? values : (values[0] ?? null))
}

const onSelect = (event: Event) => {
  const element = event.target as HTMLSelectElement
  emitKeys([...element.selectedOptions].map((option) => option.value).filter(Boolean))
}

const toggle = (option: ListItem, checked: boolean) => {
  const key = String(option.value)
  emitKeys(checked ? [...selected.value, key] : selected.value.filter((item) => item !== key))
}
</script>

<template>
  <select
    v-if="display === 'dropdown'"
    :name="name"
    :multiple="many"
    :required="required"
    :disabled="disabled || loading"
    @change="onSelect"
  >
    <option v-if="!many" value="">{{ t('dynamic_list.field.select_option') }}</option>
    <option
      v-for="option in options"
      :key="option.value"
      :value="String(option.value)"
      :selected="isSelected(option)"
    >
      {{ option.label }}
    </option>
  </select>

  <div v-else role="group">
    <label v-for="option in options" :key="option.value">
      <input
        :type="display === 'radio' ? 'radio' : 'checkbox'"
        :name="name"
        :value="String(option.value)"
        :checked="isSelected(option)"
        :disabled="disabled"
        @change="toggle(option, ($event.target as HTMLInputElement).checked)"
      />
      {{ option.label }}
    </label>
  </div>
</template>
