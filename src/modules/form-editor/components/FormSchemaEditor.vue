<script setup lang="ts">
import { ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { FORM_ITEM_TYPES, type FormItemType } from '@/modules/form'
import type { SchemaEditor } from '../composables/useSchemaEditor'
import ItemEditor from './ItemEditor.vue'
import ItemLogicEditor from './ItemLogicEditor.vue'
import SignaturesEditor from './SignaturesEditor.vue'

defineProps<{ editor: SchemaEditor }>()

const { t } = useI18n()
const newType = ref<FormItemType>('text')

const text = (event: Event) => (event.target as HTMLInputElement).value
const checked = (event: Event) => (event.target as HTMLInputElement).checked

const confirmThen = (message: string, action: () => void) => {
  if (window.confirm(message)) action()
}
</script>

<template>
  <div>
    <section>
      <h2>{{ t('form_editor.steps.title') }}</h2>
      <ol>
        <li v-for="(step, index) in editor.schema.value.steps" :key="step.id">
          <button
            type="button"
            :aria-current="step.id === editor.selectedStepId.value"
            @click="editor.selectStep(step.id)"
          >
            {{ step.title }}
          </button>
          <button type="button" :disabled="index === 0" @click="editor.shiftStep(step.id, -1)">
            {{ t('form_editor.move_up') }}
          </button>
          <button
            type="button"
            :disabled="index === editor.schema.value.steps.length - 1"
            @click="editor.shiftStep(step.id, 1)"
          >
            {{ t('form_editor.move_down') }}
          </button>
          <button
            type="button"
            :disabled="editor.schema.value.steps.length <= 1"
            @click="
              confirmThen(t('form_editor.steps.delete_confirm'), () => editor.removeStep(step.id))
            "
          >
            {{ t('form_editor.delete') }}
          </button>
        </li>
      </ol>
      <button type="button" @click="editor.createStep(t('form_editor.steps.default_title'))">
        {{ t('form_editor.steps.new') }}
      </button>

      <fieldset v-if="editor.selectedStep.value">
        <legend>{{ t('form_editor.steps.config') }}</legend>
        <label>
          {{ t('form_editor.steps.step_title') }}
          <input
            name="step_title"
            :value="editor.selectedStep.value.title"
            @input="editor.patchStep(editor.selectedStep.value.id, { title: text($event) })"
          />
        </label>
        <label>
          {{ t('form_editor.steps.desc') }}
          <textarea
            name="step_desc"
            :value="editor.selectedStep.value.desc ?? ''"
            @input="editor.patchStep(editor.selectedStep.value.id, { desc: text($event) })"
          />
        </label>
        <label>
          <input
            type="checkbox"
            :checked="editor.selectedStep.value.repeatable === true"
            @change="
              editor.patchStep(editor.selectedStep.value.id, { repeatable: checked($event) })
            "
          />
          {{ t('form_editor.steps.repeatable') }}
        </label>
        <label>
          <input
            type="checkbox"
            :checked="editor.selectedStep.value.hide === true"
            @change="editor.patchStep(editor.selectedStep.value.id, { hide: checked($event) })"
          />
          {{ t('form_editor.item.hide_by_default') }}
        </label>
      </fieldset>
    </section>

    <section>
      <h2>{{ t('form_editor.items.title') }}</h2>
      <p v-if="editor.itemsOfSelected.value.length === 0">{{ t('form_editor.items.empty') }}</p>

      <ul>
        <li v-for="(item, index) in editor.itemsOfSelected.value" :key="item.id">
          <strong>{{ item.title }}</strong>
          ({{ t(`form_editor.types.${item.type}`) }})
          <button type="button" @click="editor.toggleEditing(item.id)">
            {{ t('form_editor.items.edit') }}
          </button>
          <button type="button" @click="editor.toggleLogic(item.id)">
            {{ t('form_editor.items.logic') }}
          </button>
          <button type="button" :disabled="index === 0" @click="editor.shiftItem(item.id, -1)">
            {{ t('form_editor.move_up') }}
          </button>
          <button
            type="button"
            :disabled="index === editor.itemsOfSelected.value.length - 1"
            @click="editor.shiftItem(item.id, 1)"
          >
            {{ t('form_editor.move_down') }}
          </button>
          <button
            type="button"
            @click="
              confirmThen(t('form_editor.items.delete_confirm'), () => editor.removeItem(item.id))
            "
          >
            {{ t('form_editor.delete') }}
          </button>
          <p v-for="issue in editor.issuesFor(item.id)" :key="issue.code" role="alert">
            {{ t(`form_editor.issues.${issue.code}`) }}
          </p>
          <ItemEditor v-if="editor.editingItemId.value === item.id" :editor="editor" :item="item" />
          <ItemLogicEditor
            v-if="editor.logicItemId.value === item.id"
            :editor="editor"
            :item="item"
          />
        </li>
      </ul>

      <label>
        {{ t('form_editor.items.type') }}
        <select v-model="newType">
          <option v-for="type in FORM_ITEM_TYPES" :key="type" :value="type">
            {{ t(`form_editor.types.${type}`) }}
          </option>
        </select>
      </label>
      <button type="button" @click="editor.createItem(newType)">
        {{ t('form_editor.items.add') }}
      </button>
    </section>

    <SignaturesEditor :editor="editor" />
  </div>
</template>
