<script setup lang="ts">
import { useI18n } from 'vue-i18n'
import { useErrorMessage } from '@/core/composables/useErrorMessage'
import { useFieldsManager } from '../composables/useFieldsManager'
import FieldForm from './FieldForm.vue'

const props = defineProps<{ listId: string }>()

const { t } = useI18n()
const errorText = useErrorMessage()
const { fields, editing, load, remove, move, saved } = useFieldsManager(() => props.listId)

const confirmRemove = (field: (typeof fields.value)[number]) => {
  if (window.confirm(t('dynamic_list_admin.field.confirm_delete'))) void remove.run(field)
}
</script>

<template>
  <section>
    <h2>{{ t('dynamic_list_admin.fields_title') }}</h2>

    <p v-if="load.error.value" role="alert">{{ errorText(load.error.value) }}</p>
    <p v-if="remove.error.value" role="alert">{{ errorText(remove.error.value) }}</p>
    <p v-if="move.error.value" role="alert">{{ errorText(move.error.value) }}</p>

    <FieldForm
      v-if="editing"
      :key="editing === 'new' ? 'new' : editing.id"
      :list-id="listId"
      :field="editing === 'new' ? null : editing"
      @saved="saved"
      @cancel="editing = null"
    />
    <button v-else type="button" @click="editing = 'new'">
      {{ t('dynamic_list_admin.field.new') }}
    </button>

    <p v-if="fields.length === 0 && !load.loading.value">
      {{ t('dynamic_list_admin.field.no_fields') }}
    </p>
    <table v-else>
      <thead>
        <tr>
          <th>{{ t('dynamic_list_admin.field.name') }}</th>
          <th>{{ t('dynamic_list_admin.field.key') }}</th>
          <th>{{ t('dynamic_list_admin.field.type') }}</th>
          <th>{{ t('dynamic_list_admin.field.is_active') }}</th>
          <th>{{ t('table.actions') }}</th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="(field, index) in fields" :key="field.id">
          <td>{{ field.name }}</td>
          <td>{{ field.key }}</td>
          <td>{{ t(`dynamic_list_admin.field.type_${field.type}`) }}</td>
          <td>
            {{
              field.is_active === false
                ? t('dynamic_list_admin.inactive')
                : t('dynamic_list_admin.active')
            }}
          </td>
          <td>
            <button type="button" :disabled="index === 0" @click="move.run(index, -1)">
              {{ t('dynamic_list_admin.field.move_up') }}
            </button>
            <button
              type="button"
              :disabled="index === fields.length - 1"
              @click="move.run(index, 1)"
            >
              {{ t('dynamic_list_admin.field.move_down') }}
            </button>
            <button type="button" @click="editing = field">{{ t('button.edit') }}</button>
            <button v-if="!field.is_protected" type="button" @click="confirmRemove(field)">
              {{ t('button.delete') }}
            </button>
          </td>
        </tr>
      </tbody>
    </table>
  </section>
</template>
