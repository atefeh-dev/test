import { defineModule } from '@/core/module'
import en from './locales/en.json'
import fa from './locales/fa.json'

export default function form() {
  return defineModule({
    id: 'form',
    requires: ['dynamic-list'],
    locales: { en, fa },
  })
}

export { default as FormItemInput } from './components/FormItemInput.vue'
export { useFormFill } from './composables/useFormFill'
export {
  addGroup,
  emptyAnswers,
  getItem,
  getValue,
  groupsOf,
  normalizeAnswers,
  removeGroup,
  setItem,
} from './answers'
export type { AnswerMetadata } from './answers'
export { defaultItemValue, isItemEmpty } from './item-types'
export { computeVisibility, evaluateCondition, isItemVisible, isStepVisible } from './logic'
export type { Visibility } from './logic'
export { processLabel } from './labels'
export { buildReview } from './review'
export type { ReviewGroup, ReviewLabels, ReviewRow, ReviewStep } from './review'
export { validateForm, validateStep } from './validation'
export type { IssueCode, ValidationIssue } from './validation'
export { FORM_ITEM_TYPES } from './types'
export type {
  FormAnswerGroup,
  FormAnswerItem,
  FormAnswers,
  FormItem,
  FormItemType,
  FormLogic,
  FormSchema,
  FormSignature,
  FormStep,
  ListDisplay,
  LogicAction,
  LogicActionType,
  LogicCompare,
  LogicCondition,
} from './types'
