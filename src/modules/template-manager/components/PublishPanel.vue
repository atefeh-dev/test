<script setup lang="ts">
import { ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { useErrorMessage } from '@/core/composables/useErrorMessage'
import { SLUG_PATTERN } from '@/core/utils/slug'
import { TEMPLATE_STATUSES } from '@/modules/template'
import { usePublishForm } from '../composables/usePublishForm'
import type { useTemplateDetail } from '../composables/useTemplateDetail'

const props = defineProps<{ detail: ReturnType<typeof useTemplateDetail> }>()

const { t } = useI18n()
const errorText = useErrorMessage()
const { form, payload } = usePublishForm(() => props.detail.template.value!)
const slugPattern = SLUG_PATTERN.source
const published = ref(false)

const run = async (data: ReturnType<typeof payload>) => {
  published.value = false
  const result = await props.detail.publish.run(data)
  published.value = result.ok
}

const update = () => {
  if (window.confirm(t('template.show.publish.confirm_update'))) void run({})
}
</script>

<template>
  <section>
    <h2>{{ t('template.show.publish.button') }}</h2>

    <button v-if="detail.template.value?.has_public_template" type="button" @click="update">
      {{ t('template.show.publish.button') }}
    </button>

    <form v-else @submit.prevent="run(payload())">
      <h3>{{ t('template.show.publish.modal.title') }}</h3>
      <label>
        {{ t('template.create.name') }}
        <input v-model="form.name" name="name" required />
      </label>
      <label>
        {{ t('template.create.description') }}
        <textarea v-model="form.description" name="description" />
      </label>
      <label>
        {{ t('template.show.publish.modal.slug') }}
        <input v-model="form.slug" name="slug" :pattern="slugPattern" required />
      </label>
      <small>{{ t('template.show.publish.modal.slug_help') }}</small>
      <label>
        {{ t('template.create.status') }}
        <select v-model="form.status" name="status">
          <option v-for="status in TEMPLATE_STATUSES" :key="status" :value="status">
            {{ t(`template.status.${status}`) }}
          </option>
        </select>
      </label>
      <label>
        <input v-model="form.show_in_front" type="checkbox" name="show_in_front" />
        {{ t('template.show.publish.modal.show_in_front') }}
      </label>
      <label>
        <input v-model="form.is_main_page_form" type="checkbox" name="is_main_page_form" />
        {{ t('template.show.publish.modal.is_main_page_form') }}
      </label>
      <button type="submit" :disabled="detail.publish.loading.value">
        {{ t('template.show.publish.button') }}
      </button>
    </form>

    <p v-if="detail.publish.error.value" role="alert">
      {{ errorText(detail.publish.error.value) }}
    </p>
    <p v-if="published" role="status">{{ t('template.show.publish.success') }}</p>
  </section>
</template>
