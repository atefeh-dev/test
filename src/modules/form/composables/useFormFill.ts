import { computed, ref, shallowRef, toValue, watch, type MaybeRefOrGetter, type Ref } from 'vue'
import {
  addGroup,
  ensureGroup,
  groupsOf,
  normalizeAnswers,
  removeGroup,
  setItem,
  type AnswerMetadata,
} from '../answers'
import { processLabel } from '../labels'
import { computeVisibility, isItemVisible, isStepVisible } from '../logic'
import type { FormItem, FormSchema } from '../types'
import { validateForm, validateStep, type ValidationIssue } from '../validation'

const remember = (list: Ref<string[]>, id: string) => {
  if (!list.value.includes(id)) list.value = [...list.value, id]
}

export function useFormFill(source: MaybeRefOrGetter<FormSchema>, initial: unknown = null) {
  const schema = computed(() => toValue(source))
  const answers = shallowRef(normalizeAnswers(schema.value, initial))
  const visibility = computed(() => computeVisibility(schema.value, answers.value))
  const visibleSteps = computed(() =>
    schema.value.steps.filter((step) => isStepVisible(visibility.value, step.id)),
  )

  const saved = answers.value.steps.some((group) => group.items.length > 0)
  const reached = ref<string[]>(saved ? schema.value.steps.map((step) => step.id) : [])
  const completed = ref<string[]>(saved ? schema.value.steps.map((step) => step.id) : [])
  const currentStepId = ref<string | null>(null)
  const issues = shallowRef<ValidationIssue[]>([])

  const currentStep = computed(
    () => schema.value.steps.find((step) => step.id === currentStepId.value) ?? null,
  )

  function enter(stepId: string) {
    answers.value = ensureGroup(answers.value, stepId).answers
    remember(reached, stepId)
    currentStepId.value = stepId
    issues.value = []
  }

  function goTo(stepId: string) {
    if (reached.value.includes(stepId) && isStepVisible(visibility.value, stepId)) enter(stepId)
  }

  function continueStep() {
    const stepId = currentStepId.value

    if (!stepId) return { ok: false as const, issues: [] as ValidationIssue[] }

    const found = validateStep(schema.value, answers.value, visibility.value, stepId)

    if (found.length > 0) {
      issues.value = found
      return { ok: false as const, issues: found }
    }

    remember(completed, stepId)

    const next = visibleSteps.value[visibleSteps.value.findIndex((step) => step.id === stepId) + 1]

    if (next) enter(next.id)

    return { ok: true as const, finished: !next }
  }

  function validateAll() {
    issues.value = validateForm(schema.value, answers.value, visibility.value)
    return issues.value
  }

  function setValue(groupId: string, itemId: string, value: unknown, metadata?: AnswerMetadata) {
    answers.value = setItem(answers.value, groupId, itemId, value, metadata)
    issues.value = issues.value.filter(
      (issue) => !(issue.groupId === groupId && issue.itemId === itemId),
    )
  }

  function addStepGroup(stepId: string) {
    const result = addGroup(answers.value, stepId)
    answers.value = result.answers
    return result.groupId
  }

  function removeStepGroup(groupId: string) {
    const group = answers.value.steps.find((candidate) => candidate.group_id === groupId)

    if (group && groupsOf(answers.value, group.step_id).length > 1) {
      answers.value = removeGroup(answers.value, groupId)
    }
  }

  const groupsFor = (stepId: string) => groupsOf(answers.value, stepId)

  const itemsFor = (stepId: string, groupId: string): FormItem[] =>
    schema.value.items.filter(
      (item) => item.step === stepId && isItemVisible(visibility.value, groupId, item.id),
    )

  const labelFor = (item: FormItem, groupId: string) =>
    processLabel(item.title, item, groupId, schema.value, answers.value)

  const issueFor = (groupId: string, itemId: string) =>
    issues.value.find((issue) => issue.groupId === groupId && issue.itemId === itemId)

  const toPayload = () => normalizeAnswers(schema.value, answers.value)

  const first = visibleSteps.value[0]
  if (first) enter(first.id)

  watch(
    visibleSteps,
    (steps) => {
      if (currentStepId.value && steps.some((step) => step.id === currentStepId.value)) return

      const fallback = steps.find((step) => reached.value.includes(step.id)) ?? steps[0]
      if (fallback) enter(fallback.id)
      else currentStepId.value = null
    },
    { flush: 'sync' },
  )

  return {
    answers,
    visibility,
    visibleSteps,
    currentStep,
    reached,
    completed,
    issues,
    goTo,
    continueStep,
    validateAll,
    setValue,
    addGroup: addStepGroup,
    removeGroup: removeStepGroup,
    groupsFor,
    itemsFor,
    labelFor,
    issueFor,
    toPayload,
  }
}
