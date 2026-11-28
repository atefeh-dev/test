<script setup lang="ts">
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import { useRecordOptions } from '@/modules/dynamic-list'
import type { AnswerMetadata } from '../answers'
import type { FormItem } from '../types'
import type { ValidationIssue } from '../validation'

const props = defineProps<{
  item: FormItem
  label: string
  value: unknown
  date?: string | null
  issue?: ValidationIssue
  disabled?: boolean
}>()
const emit = defineEmits<{ change: [value: unknown, metadata?: AnswerMetadata] }>()

const { t } = useI18n()

const required = computed(() => props.item.meta?.required === true)
const textMeta = computed(() =>
  props.item.type === 'text' || props.item.type === 'note' ? props.item.meta : undefined,
)
const numberMeta = computed(() => (props.item.type === 'number' ? props.item.meta : undefined))
const listItems = computed(() =>
  props.item.type === 'list'
    ? (props.item.meta?.items ?? []).filter((option) => option.value.trim() && option.label.trim())
    : [],
)
const records = useRecordOptions(() =>
  props.item.type === 'dynamic_list' ? props.item.meta?.dynamic_list_id : undefined,
)

const shown = computed(() => (props.value ?? '') as string | number)
const raw = (event: Event) => (event.target as HTMLInputElement).value

const onText = (event: Event) => emit('change', raw(event) || null)
const onNumber = (event: Event) => emit('change', raw(event) === '' ? null : Number(raw(event)))
const onCheck = (event: Event) => emit('change', (event.target as HTMLInputElement).checked)
const onPaymentAmount = (event: Event) =>
  emit('change', raw(event) === '' ? null : Number(raw(event)), { date: props.date ?? null })
const onPaymentDate = (event: Event) => emit('change', props.value, { date: raw(event) || null })

const choose = (options: Array<{ value: string; label: string }>, value: string) => {
  const selected = options.find((option) => option.value === value)
  emit('change', selected ? selected.value : null, selected ? { label: selected.label } : undefined)
}
const chooseRecord = (value: string) =>
  choose(
    records.options.value.map((option) => ({ value: String(option.value), label: option.label })),
    value,
  )
</script>

<template>
  <fieldset v-if="item.type === 'list' && item.meta?.type !== 'dropdown' && item.meta?.type">
    <legend>{{ label }}</legend>
    <label v-for="option in listItems" :key="option.value">
      <input
        type="radio"
        :name="item.id"
        :value="option.value"
        :checked="value === option.value"
        :disabled="disabled"
        @change="choose(listItems, option.value)"
      />
      {{ option.label }}
    </label>
    <p v-if="issue" role="alert">{{ t(`form.validation.${issue.code}`) }}</p>
  </fieldset>

  <label v-else>
    {{ label }}

    <textarea
      v-if="item.type === 'note' || (item.type === 'text' && textMeta?.textarea)"
      :name="item.key"
      :value="shown"
      :required="required"
      :minlength="textMeta?.minlength"
      :maxlength="textMeta?.maxlength"
      :disabled="disabled"
      @input="onText"
    />
    <input
      v-else-if="item.type === 'text'"
      type="text"
      :name="item.key"
      :value="shown"
      :required="required"
      :minlength="textMeta?.minlength"
      :maxlength="textMeta?.maxlength"
      :disabled="disabled"
      @input="onText"
    />
    <input
      v-else-if="item.type === 'number'"
      type="number"
      :name="item.key"
      :value="shown"
      :required="required"
      :min="numberMeta?.min"
      :max="numberMeta?.max"
      step="any"
      :disabled="disabled"
      @input="onNumber"
    />
    <input
      v-else-if="item.type === 'date'"
      type="date"
      :name="item.key"
      :value="shown"
      :required="required"
      :disabled="disabled"
      @input="onText"
    />
    <input
      v-else-if="item.type === 'checkbox'"
      type="checkbox"
      :name="item.key"
      :checked="value === true"
      :required="required"
      :disabled="disabled"
      @change="onCheck"
    />
    <template v-else-if="item.type === 'payment'">
      <input
        type="number"
        :name="item.key"
        :value="shown"
        :required="required"
        min="0.01"
        step="any"
        :disabled="disabled"
        @input="onPaymentAmount"
      />
      <label>
        {{ t('form.payment_date') }}
        <input
          type="date"
          :name="`${item.key}_date`"
          :value="date ?? ''"
          :disabled="disabled"
          @input="onPaymentDate"
        />
      </label>
    </template>
    <select
      v-else-if="item.type === 'list'"
      :name="item.key"
      :required="required"
      :disabled="disabled"
      @change="choose(listItems, ($event.target as HTMLSelectElement).value)"
    >
      <option value="">{{ t('form.select_option') }}</option>
      <option
        v-for="option in listItems"
        :key="option.value"
        :value="option.value"
        :selected="value === option.value"
      >
        {{ option.label }}
      </option>
    </select>
    <select
      v-else-if="item.type === 'dynamic_list'"
      :name="item.key"
      :required="required"
      :disabled="disabled || records.loading.value"
      @change="chooseRecord(($event.target as HTMLSelectElement).value)"
    >
      <option value="">{{ t('form.select_option') }}</option>
      <option
        v-for="option in records.options.value"
        :key="option.value"
        :value="String(option.value)"
        :selected="value === option.value"
      >
        {{ option.label }}
      </option>
    </select>

    <span v-if="issue" role="alert">{{ t(`form.validation.${issue.code}`) }}</span>
  </label>
</template>
