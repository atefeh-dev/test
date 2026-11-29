<script setup lang="ts">
import { computed, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { mentionHtml, mentionLabel, type MentionOption } from '@/modules/template-export'

const props = defineProps<{
  modelValue: string
  mentions: MentionOption[]
  label: string
  name?: string
}>()
const emit = defineEmits<{ 'update:modelValue': [value: string] }>()

const { t } = useI18n()
const area = ref<HTMLTextAreaElement | null>(null)
const picker = ref('')

const usable = computed(() => props.mentions.filter((option) => !option.disabled))

const insert = () => {
  const option = usable.value.find((candidate) => candidate.value === picker.value)

  picker.value = ''

  if (!option) return

  const element = area.value
  const start = element?.selectionStart ?? props.modelValue.length
  const end = element?.selectionEnd ?? start

  emit(
    'update:modelValue',
    props.modelValue.slice(0, start) +
      mentionHtml(option.value, mentionLabel(option)) +
      props.modelValue.slice(end),
  )
}
</script>

<template>
  <div>
    <label>
      {{ label }}
      <textarea
        ref="area"
        :name="name"
        dir="auto"
        :value="modelValue"
        @input="emit('update:modelValue', ($event.target as HTMLTextAreaElement).value)"
      />
    </label>
    <label v-if="usable.length > 0">
      {{ t('export_pdf.insert_variable') }}
      <select v-model="picker" @change="insert">
        <option value="">{{ t('export_pdf.select_variable') }}</option>
        <option v-for="option in usable" :key="option.value" :value="option.value">
          {{ mentionLabel(option) }}
        </option>
      </select>
    </label>
  </div>
</template>
