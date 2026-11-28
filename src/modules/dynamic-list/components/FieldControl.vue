<script setup lang="ts">
import { computed } from 'vue'
import { fieldConstraints } from '../fields'
import type { DynamicListField } from '../types'

const props = defineProps<{
  field: DynamicListField
  modelValue: unknown
  disabled?: boolean
  name?: string
}>()
const emit = defineEmits<{ 'update:modelValue': [value: unknown] }>()

const constraints = computed(() => fieldConstraints(props.field))
const shown = computed(() => (props.modelValue ?? '') as string | number)

const inputValue = (event: Event) => (event.target as HTMLInputElement).value

const onText = (event: Event) => emit('update:modelValue', inputValue(event) || null)
const onNumber = (event: Event) => {
  const raw = inputValue(event)
  emit('update:modelValue', raw === '' ? null : Number(raw))
}
const onCheck = (event: Event) =>
  emit('update:modelValue', (event.target as HTMLInputElement).checked)
</script>

<template>
  <textarea
    v-if="field.type === 'note'"
    :name="name"
    :value="shown"
    :required="constraints.required"
    :minlength="constraints.minlength"
    :maxlength="constraints.maxlength"
    :rows="constraints.rows"
    :disabled="disabled"
    @input="onText"
  />
  <input
    v-else-if="field.type === 'number'"
    type="number"
    :name="name"
    :value="shown"
    :required="constraints.required"
    :min="constraints.min"
    :max="constraints.max"
    :step="constraints.step"
    :disabled="disabled"
    @input="onNumber"
  />
  <input
    v-else-if="field.type === 'date'"
    type="date"
    :name="name"
    :value="shown"
    :required="constraints.required"
    :disabled="disabled"
    @input="onText"
  />
  <input
    v-else-if="field.type === 'checkbox'"
    type="checkbox"
    :name="name"
    :checked="modelValue === true"
    :disabled="disabled"
    @change="onCheck"
  />
  <input
    v-else
    type="text"
    :name="name"
    :value="shown"
    :required="constraints.required"
    :minlength="constraints.minlength"
    :maxlength="constraints.maxlength"
    :disabled="disabled"
    @input="onText"
  />
</template>
