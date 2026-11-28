<script setup lang="ts">
import { useI18n } from 'vue-i18n'
import { useErrorMessage } from '@/core/composables/useErrorMessage'
import { FIELD_TYPES, type DynamicListField } from '@/modules/dynamic-list'
import { useFieldForm } from '../composables/useFieldForm'
import SchemaEditor from './SchemaEditor.vue'

const props = defineProps<{ listId: string; field: DynamicListField | null }>()
const emit = defineEmits<{ saved: []; cancel: [] }>()

const { t } = useI18n()
const errorText = useErrorMessage()
const { form, schema, submit, lists } = useFieldForm(() => props.listId, props.field)

const onSubmit = async () => {
  const result = await submit.run()
  if (result.ok) emit('saved')
}
</script>

<template>
  <form @submit.prevent="onSubmit">
    <label>
      {{ t('dynamic_list_admin.field.key') }}
      <input v-model="form.key" name="key" :disabled="field?.is_protected" required />
    </label>
    <small v-if="field?.is_protected">{{ t('dynamic_list_admin.field.key_protected_note') }}</small>

    <label>
      {{ t('dynamic_list_admin.field.name') }}
      <input v-model="form.name" name="name" required />
    </label>

    <label>
      {{ t('dynamic_list_admin.field.type') }}
      <select v-model="form.type" name="type" :disabled="field?.is_protected" required>
        <option v-for="type in FIELD_TYPES" :key="type" :value="type">
          {{ t(`dynamic_list_admin.field.type_${type}`) }}
        </option>
      </select>
    </label>
    <small v-if="field?.is_protected">{{
      t('dynamic_list_admin.field.type_protected_note')
    }}</small>

    <label>
      <input v-model="form.is_active" type="checkbox" name="is_active" />
      {{ t('dynamic_list_admin.field.is_active') }}
    </label>

    <SchemaEditor v-model="schema" :type="form.type" :lists="lists.data.value ?? []" />

    <p v-if="submit.error.value" role="alert">{{ errorText(submit.error.value) }}</p>
    <button type="submit" :disabled="submit.loading.value">
      {{ field ? t('button.update') : t('button.create') }}
    </button>
    <button type="button" @click="emit('cancel')">{{ t('button.cancel') }}</button>
  </form>
</template>
