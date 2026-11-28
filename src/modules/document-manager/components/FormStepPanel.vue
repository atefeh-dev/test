<script setup lang="ts">
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import { useErrorMessage } from '@/core/composables/useErrorMessage'
import {
  defaultItemValue,
  FormItemInput,
  getItem,
  getValue,
  type FormItem,
  type useFormFill,
} from '@/modules/form'
import type { DocumentWizard } from '../composables/useDocumentWizard'

const props = defineProps<{ wizard: DocumentWizard; fill: ReturnType<typeof useFormFill> }>()

const { t } = useI18n()
const errorText = useErrorMessage()
const { fill } = props
const { completed, saveForm, advance } = props.wizard

const steps = fill.visibleSteps
const current = fill.currentStep
const index = computed(() => steps.value.findIndex((step) => step.id === current.value?.id))
const isLast = computed(() => index.value === steps.value.length - 1)

const valueOf = (groupId: string, item: FormItem) =>
  getValue(fill.answers.value, groupId, item.id) ?? defaultItemValue(item)

const dateOf = (groupId: string, item: FormItem) =>
  getItem(fill.answers.value, groupId, item.id)?.date

const saveAndAdvance = async () => {
  const saved = await saveForm.run(fill.toPayload())

  if (saved.ok) await advance.run('form')
}

const next = async () => {
  if (completed.value) {
    const target = steps.value[index.value + 1]

    if (target) fill.goTo(target.id)
    else await advance.run('form')
    return
  }

  const result = fill.continueStep()

  if (result.ok && result.finished) await saveAndAdvance()
}

const previous = () => {
  const target = steps.value[index.value - 1]

  if (target) fill.goTo(target.id)
  else props.wizard.go('template')
}
</script>

<template>
  <section v-if="current">
    <ol>
      <li v-for="step in steps" :key="step.id">
        <button
          type="button"
          :aria-current="step.id === current.id"
          :disabled="!fill.reached.value.includes(step.id)"
          @click="fill.goTo(step.id)"
        >
          {{ step.title }}
        </button>
      </li>
    </ol>

    <h2>{{ current.title }}</h2>
    <p v-if="current.desc">{{ current.desc }}</p>

    <div v-for="(group, position) in fill.groupsFor(current.id)" :key="group.group_id">
      <fieldset>
        <legend v-if="current.repeatable">{{ current.title }} #{{ position + 1 }}</legend>
        <FormItemInput
          v-for="item in fill.itemsFor(current.id, group.group_id)"
          :key="item.id"
          :item="item"
          :label="fill.labelFor(item, group.group_id)"
          :value="valueOf(group.group_id, item)"
          :date="dateOf(group.group_id, item)"
          :issue="fill.issueFor(group.group_id, item.id)"
          :disabled="completed || item.readonly"
          @change="(value, metadata) => fill.setValue(group.group_id, item.id, value, metadata)"
        />
        <button
          v-if="current.repeatable && fill.groupsFor(current.id).length > 1 && !completed"
          type="button"
          @click="fill.removeGroup(group.group_id)"
        >
          {{ t('document.form.remove_group') }}
        </button>
      </fieldset>
    </div>

    <button
      v-if="current.repeatable && !completed"
      type="button"
      @click="fill.addGroup(current.id)"
    >
      {{ t('document.form.add_group') }}
    </button>

    <p v-if="saveForm.error.value" role="alert">{{ errorText(saveForm.error.value) }}</p>
    <p v-if="advance.error.value" role="alert">{{ errorText(advance.error.value) }}</p>

    <button type="button" @click="previous">{{ t('button.back') }}</button>
    <button type="button" :disabled="saveForm.loading.value || advance.loading.value" @click="next">
      {{ isLast && !completed ? t('document.form.save_and_review') : t('document.form.next') }}
    </button>
  </section>
</template>
