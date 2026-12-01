<script setup lang="ts">
import { computed, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { useErrorMessage } from '@/core/composables/useErrorMessage'
import PublishPanel from '../components/PublishPanel.vue'
import TemplateDetailsForm from '../components/TemplateDetailsForm.vue'
import TemplateSchemaTab from '../components/TemplateSchemaTab.vue'
import { useTemplateDetail } from '../composables/useTemplateDetail'
import { templateTabs } from '../tabs'

const { t } = useI18n()
const errorText = useErrorMessage()
const detail = useTemplateDetail()
const tab = ref('detail')
const extraTabs = templateTabs.entries
const extraTab = computed(() => extraTabs.value.find((entry) => entry.id === tab.value))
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
      <button
        v-for="entry in extraTabs"
        :key="entry.id"
        type="button"
        :aria-current="tab === entry.id"
        @click="tab = entry.id"
      >
        {{ t(entry.label) }}
      </button>
    </nav>

    <template v-if="tab === 'detail'">
      <TemplateDetailsForm :detail="detail" />
      <PublishPanel :detail="detail" />
    </template>
    <TemplateSchemaTab v-else-if="tab === 'form'" :detail="detail" />
    <component
      :is="extraTab.component"
      v-else-if="extraTab"
      :template-id="detail.id"
      :version-id="detail.template.value.active_version_id"
    />
  </template>
</template>
