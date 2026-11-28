<script setup lang="ts">
import { useI18n } from 'vue-i18n'
import { useErrorMessage } from '@/core/composables/useErrorMessage'
import { pageCount } from '@/core/utils/pagination'
import type { Template } from '@/modules/template'
import { useTemplatePicker } from '../composables/useTemplatePicker'

const emit = defineEmits<{ select: [template: Template] }>()

const { t } = useI18n()
const errorText = useErrorMessage()
const { page, templates, load } = useTemplatePicker()
</script>

<template>
  <section>
    <h2>{{ t('document.form.select_template_title') }}</h2>
    <p>{{ t('document.form.select_template_desc') }}</p>

    <p v-if="load.error.value" role="alert">{{ errorText(load.error.value) }}</p>
    <p v-if="load.loading.value">{{ t('table.loading') }}</p>

    <template v-if="templates">
      <p v-if="templates.data.length === 0">{{ t('table.no_data') }}</p>
      <ul v-else>
        <li v-for="template in templates.data" :key="template.id">
          <strong>{{ template.name }}</strong>
          <span v-if="template.description"> {{ template.description }}</span>
          <button type="button" @click="emit('select', template)">
            {{ t('document.form.select') }}
          </button>
        </li>
      </ul>

      <nav v-if="pageCount(templates.meta) > 1">
        <button type="button" :disabled="page <= 1" @click="page--">
          {{ t('button.previous') }}
        </button>
        <span>{{ t('table.page', { current: page, total: pageCount(templates.meta) }) }}</span>
        <button type="button" :disabled="page >= pageCount(templates.meta)" @click="page++">
          {{ t('button.next') }}
        </button>
      </nav>
    </template>
  </section>
</template>
