<script setup lang="ts">
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import type {
  FormItem,
  LogicAction,
  LogicActionType,
  LogicCompare,
  LogicCondition,
} from '@/modules/form'
import type { SchemaEditor } from '../composables/useSchemaEditor'

const props = defineProps<{ editor: SchemaEditor; item: FormItem }>()

const { t } = useI18n()

const COMPARES: LogicCompare[] = ['eq', 'neq']
const ACTIONS: LogicActionType[] = ['hide_step', 'show_step', 'hide_item', 'show_item']

const conditions = computed(() => props.editor.conditionsOf(props.item.id))
const items = computed(() =>
  props.editor.schema.value.items.filter((entry) => entry.id !== props.item.id),
)
const steps = computed(() => props.editor.schema.value.steps)
const options = computed(() =>
  props.item.type === 'list' ? (props.item.meta?.items ?? []).filter((option) => option.value) : [],
)

const targetsFor = (type: LogicActionType) =>
  type.endsWith('step')
    ? steps.value.map((step) => ({ id: step.id, title: step.title }))
    : items.value.map((entry) => ({ id: entry.id, title: entry.title }))

const initialValue = (): unknown => (props.item.type === 'checkbox' ? true : '')

const parse = (raw: string): unknown => {
  if (props.item.type === 'checkbox') return raw === 'true'
  if (props.item.type === 'number' || props.item.type === 'payment')
    return raw === '' ? '' : Number(raw)
  return raw
}

const save = (next: LogicCondition[]) => props.editor.setLogic(props.item.id, next)
const change = (index: number, patch: Partial<LogicCondition>) =>
  save(
    conditions.value.map((condition, position) =>
      position === index ? { ...condition, ...patch } : condition,
    ),
  )
const changeActions = (index: number, actions: LogicAction[]) => change(index, { actions })

const addCondition = () =>
  save([...conditions.value, { value: initialValue(), compare: 'eq', actions: [] }])

const addAction = (index: number) => {
  const type: LogicActionType = 'hide_item'
  const target = targetsFor(type)[0]?.id

  if (target) changeActions(index, [...conditions.value[index]!.actions, { type, target }])
}

const retype = (condition: number, action: number, type: LogicActionType) => {
  const actions = conditions.value[condition]!.actions
  changeActions(
    condition,
    actions.map((entry, position) =>
      position === action ? { type, target: targetsFor(type)[0]?.id ?? '' } : entry,
    ),
  )
}

const retarget = (condition: number, action: number, target: string) =>
  changeActions(
    condition,
    conditions.value[condition]!.actions.map((entry, position) =>
      position === action ? { ...entry, target } : entry,
    ),
  )

const value = (event: Event) => (event.target as HTMLInputElement | HTMLSelectElement).value
</script>

<template>
  <fieldset>
    <legend>{{ t('form_editor.logic.title') }}</legend>
    <p v-if="conditions.length === 0">{{ t('form_editor.logic.none') }}</p>

    <fieldset v-for="(condition, index) in conditions" :key="index">
      <select
        :value="condition.compare"
        @change="change(index, { compare: value($event) as LogicCompare })"
      >
        <option v-for="compare in COMPARES" :key="compare" :value="compare">
          {{ t(`form_editor.logic.${compare}`) }}
        </option>
      </select>

      <select
        v-if="item.type === 'checkbox'"
        :value="String(condition.value)"
        @change="change(index, { value: parse(value($event)) })"
      >
        <option value="true">{{ t('form_editor.logic.yes') }}</option>
        <option value="false">{{ t('form_editor.logic.no') }}</option>
      </select>
      <select
        v-else-if="item.type === 'list'"
        :value="String(condition.value ?? '')"
        @change="change(index, { value: parse(value($event)) })"
      >
        <option v-for="option in options" :key="option.value" :value="option.value">
          {{ option.label }}
        </option>
      </select>
      <input
        v-else
        :value="String(condition.value ?? '')"
        @input="change(index, { value: parse(value($event)) })"
      />

      <div v-for="(action, position) in condition.actions" :key="position">
        <select
          :value="action.type"
          @change="retype(index, position, value($event) as LogicActionType)"
        >
          <option v-for="type in ACTIONS" :key="type" :value="type">
            {{ t(`form_editor.logic.action_types.${type}`) }}
          </option>
        </select>
        <select :value="action.target" @change="retarget(index, position, value($event))">
          <option v-for="target in targetsFor(action.type)" :key="target.id" :value="target.id">
            {{ target.title }}
          </option>
        </select>
        <button
          type="button"
          @click="
            changeActions(
              index,
              condition.actions.filter((_, i) => i !== position),
            )
          "
        >
          {{ t('form_editor.remove') }}
        </button>
      </div>

      <button type="button" @click="addAction(index)">
        {{ t('form_editor.logic.add_action') }}
      </button>
      <button type="button" @click="save(conditions.filter((_, i) => i !== index))">
        {{ t('form_editor.logic.remove_condition') }}
      </button>
    </fieldset>

    <button type="button" @click="addCondition">{{ t('form_editor.logic.add_condition') }}</button>
  </fieldset>
</template>
