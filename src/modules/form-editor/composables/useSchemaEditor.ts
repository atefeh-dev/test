import { computed, ref, shallowRef } from 'vue'
import type {
  FormItem,
  FormItemType,
  FormLogic,
  FormSchema,
  FormSignature,
  FormStep,
  LogicCondition,
} from '@/modules/form'
import {
  addItem,
  addSignature,
  addStep,
  deleteItem,
  deleteStep,
  logicOf,
  moveItem,
  moveSignature,
  moveStep,
  normalizeSchema,
  removeSignature,
  setItemLogic,
  updateItem,
  updateSignature,
  updateStep,
  validateSchema,
} from '../schema'

const snapshot = (schema: FormSchema) => JSON.stringify(schema)

export function useSchemaEditor(initial: unknown) {
  const start = normalizeSchema(initial)
  const schema = shallowRef<FormSchema>(start)
  const baseline = ref(snapshot(start))
  const selectedStepId = ref<string>(start.steps[0]!.id)
  const editingItemId = ref<string | null>(null)
  const logicItemId = ref<string | null>(null)

  const selectStep = (stepId: string) => {
    selectedStepId.value = stepId
  }
  const toggleEditing = (itemId: string) => {
    editingItemId.value = editingItemId.value === itemId ? null : itemId
  }
  const toggleLogic = (itemId: string) => {
    logicItemId.value = logicItemId.value === itemId ? null : itemId
  }

  const issues = computed(() => validateSchema(schema.value))
  const dirty = computed(() => snapshot(schema.value) !== baseline.value)
  const selectedStep = computed(
    () => schema.value.steps.find((step) => step.id === selectedStepId.value) ?? null,
  )
  const itemsOfSelected = computed(() =>
    schema.value.items.filter((item) => item.step === selectedStepId.value),
  )

  const issuesFor = (itemId: string) => issues.value.filter((issue) => issue.itemId === itemId)
  const conditionsOf = (itemId: string) => logicOf(schema.value, itemId)

  function createStep(title: string) {
    const result = addStep(schema.value, { title })
    schema.value = result.schema
    selectedStepId.value = result.step.id
    return result.step
  }

  function patchStep(stepId: string, patch: Partial<Omit<FormStep, 'id'>>) {
    schema.value = updateStep(schema.value, stepId, patch)
  }

  function removeStep(stepId: string) {
    const steps = schema.value.steps
    const next = deleteStep(schema.value, stepId)

    if (next === schema.value) return

    const index = steps.findIndex((step) => step.id === stepId)
    schema.value = next

    if (selectedStepId.value === stepId) {
      selectedStepId.value = next.steps[Math.min(index, next.steps.length - 1)]!.id
    }
    if (editingItemId.value && !next.items.some((item) => item.id === editingItemId.value)) {
      editingItemId.value = null
    }
    if (logicItemId.value && !next.items.some((item) => item.id === logicItemId.value)) {
      logicItemId.value = null
    }
  }

  const shiftStep = (stepId: string, delta: number) => {
    schema.value = moveStep(schema.value, stepId, delta)
  }

  function createItem(
    type: FormItemType,
    patch: Partial<Omit<FormItem, 'id' | 'step' | 'type'>> = {},
  ) {
    const result = addItem(schema.value, selectedStepId.value, type, patch)
    schema.value = result.schema
    editingItemId.value = result.item.id
    return result.item
  }

  const patchItem = (itemId: string, patch: Partial<Omit<FormItem, 'id'>>) => {
    schema.value = updateItem(schema.value, itemId, patch)
  }

  function removeItem(itemId: string) {
    schema.value = deleteItem(schema.value, itemId)
    if (editingItemId.value === itemId) editingItemId.value = null
    if (logicItemId.value === itemId) logicItemId.value = null
  }

  const shiftItem = (itemId: string, delta: number) => {
    schema.value = moveItem(schema.value, itemId, delta)
  }

  const setLogic = (itemId: string, conditions: LogicCondition[]) => {
    schema.value = setItemLogic(schema.value, itemId, conditions)
  }

  const createSignature = (signature: FormSignature) => {
    schema.value = addSignature(schema.value, signature)
  }
  const patchSignature = (index: number, patch: Partial<FormSignature>) => {
    schema.value = updateSignature(schema.value, index, patch)
  }
  const deleteSignature = (index: number) => {
    schema.value = removeSignature(schema.value, index)
  }
  const shiftSignature = (index: number, delta: number) => {
    schema.value = moveSignature(schema.value, index, delta)
  }

  const getSchema = (): FormSchema => ({
    ...schema.value,
    items: schema.value.items.map((item) => ({ ...item })),
    logic: (schema.value.logic ?? []) as FormLogic[],
  })

  const markSaved = () => {
    baseline.value = snapshot(schema.value)
  }

  return {
    schema,
    selectedStepId,
    selectedStep,
    itemsOfSelected,
    editingItemId,
    logicItemId,
    selectStep,
    toggleEditing,
    toggleLogic,
    issues,
    dirty,
    issuesFor,
    conditionsOf,
    createStep,
    patchStep,
    removeStep,
    shiftStep,
    createItem,
    patchItem,
    removeItem,
    shiftItem,
    setLogic,
    createSignature,
    patchSignature,
    deleteSignature,
    shiftSignature,
    getSchema,
    markSaved,
  }
}

export type SchemaEditor = ReturnType<typeof useSchemaEditor>
