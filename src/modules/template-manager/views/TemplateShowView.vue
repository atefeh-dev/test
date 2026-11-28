<script setup lang="ts">
import { ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { useErrorMessage } from '@/core/composables/useErrorMessage'
import PublishPanel from '../components/PublishPanel.vue'
import TemplateDetailsForm from '../components/TemplateDetailsForm.vue'
import TemplateSchemaTab from '../components/TemplateSchemaTab.vue'
import { useTemplateDetail } from '../composables/useTemplateDetail'

const { t } = useI18n()
const errorText = useErrorMessage()
const detail = useTemplateDetail()
const tab = ref<'detail' | 'form'>('detail')
</script>

<template>
  <h1>{{ detail.template.value?.name ?? t('template.show.title') }}</h1>

  <p v-if="detail.load.error.value" role="alert">{{ errorText(detail.load.error.value) }}</p>

  <template v-if="detail.template.value">
    <nav>
      <button type="button" :aria-current="tab === 'detail'" @click="tab = 'detail'">
        {{ t('template.show.tabs.detail') }}
      </button>
      <button type="button" :aria-current="tab === 'form'" @click="tab = 'form'">
        {{ t('template.show.tabs.form') }}
      </button>
    </nav>

    <template v-if="tab === 'detail'">
      <TemplateDetailsForm :detail="detail" />
      <PublishPanel :detail="detail" />
    </template>
    <TemplateSchemaTab v-else :detail="detail" />
  </template>
</template>
