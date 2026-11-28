<script setup lang="ts">
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import { holdsMany } from '../fields'
import type { DynamicListField } from '../types'
import FieldControl from './FieldControl.vue'
import ListControl from './ListControl.vue'

const props = defineProps<{
  field: DynamicListField
  modelValue: unknown
  disabled?: boolean
}>()
const emit = defineEmits<{ 'update:modelValue': [value: unknown] }>()

const { t } = useI18n()

const repeated = computed(() => props.field.type !== 'list' && holdsMany(props.field))
const items = computed(() => (Array.isArray(props.modelValue) ? props.modelValue : []))
const blank = computed(() => (props.field.type === 'checkbox' ? false : null))

const update = (index: number, value: unknown) =>
  emit(
    'update:modelValue',
    items.value.map((item, position) => (position === index ? value : item)),
  )
const add = () => emit('update:modelValue', [...items.value, blank.value])
const remove = (index: number) =>
  emit(
    'update:modelValue',
    items.value.filter((_, position) => position !== index),
  )
</script>

<template>
  <fieldset v-if="repeated">
    <legend>{{ field.name }}</legend>
    <div v-for="(item, index) in items" :key="index">
      <FieldControl
        :field="field"
        :model-value="item"
        :name="`${field.key}[${index}]`"
        :disabled="disabled"
        @update:model-value="update(index, $event)"
      />
      <button type="button" :disabled="disabled" @click="remove(index)">
        {{ t('dynamic_list.field.remove_value') }}
      </button>
    </div>
    <button type="button" :disabled="disabled" @click="add">
      {{ t('dynamic_list.field.add_value') }}
    </button>
  </fieldset>

  <label v-else>
    {{ field.name }}
    <ListControl
      v-if="field.type === 'list'"
      :field="field"
      :model-value="modelValue"
      :name="field.key"
      :disabled="disabled"
      @update:model-value="emit('update:modelValue', $event)"
    />
    <FieldControl
      v-else
      :field="field"
      :model-value="modelValue"
      :name="field.key"
      :disabled="disabled"
      @update:model-value="emit('update:modelValue', $event)"
    />
  </label>
</template>
