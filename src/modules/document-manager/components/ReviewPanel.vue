<script setup lang="ts">
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import { useErrorMessage } from '@/core/composables/useErrorMessage'
import { useFormat } from '@/core/composables/useFormat'
import { buildReview, type useFormFill } from '@/modules/form'
import type { DocumentWizard } from '../composables/useDocumentWizard'

const props = defineProps<{ wizard: DocumentWizard; fill: ReturnType<typeof useFormFill> }>()

const { t } = useI18n()
const errorText = useErrorMessage()
const format = useFormat()
const { advance, back, go } = props.wizard

const review = computed(() =>
  buildReview(
    props.wizard.detail.value!.form.schema,
    props.fill.answers.value,
    props.fill.visibility.value,
    {
      yes: t('document.review.yes'),
      no: t('document.review.no'),
      empty: t('document.review.empty'),
      date: format.date,
    },
  ),
)

const edit = (stepId: string) => {
  props.fill.goTo(stepId)
  go('form')
}
</script>

<template>
  <section>
    <h2>{{ t('document.show.tabs.review.title') }}</h2>
    <p>{{ t('document.show.tabs.review.page_desc') }}</p>

    <article v-for="step in review" :key="step.stepId">
      <h3>{{ step.title }}</h3>
      <button type="button" :disabled="wizard.completed.value" @click="edit(step.stepId)">
        {{ t('button.edit') }}
      </button>

      <dl v-for="group in step.groups" :key="group.groupId">
        <template v-for="row in group.rows" :key="row.itemId">
          <dt>{{ row.title }}</dt>
          <dd>{{ row.display }}</dd>
        </template>
      </dl>
    </article>

    <p v-if="advance.error.value" role="alert">{{ errorText(advance.error.value) }}</p>
    <button type="button" @click="back">{{ t('button.back') }}</button>
    <button type="button" :disabled="advance.loading.value" @click="advance.run('review')">
      {{ t('document.form.next') }}
    </button>
  </section>
</template>
