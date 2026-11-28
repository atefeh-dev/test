export const FORM_ITEM_TYPES = [
  'text',
  'note',
  'number',
  'list',
  'dynamic_list',
  'payment',
  'checkbox',
  'date',
] as const

export type FormItemType = (typeof FORM_ITEM_TYPES)[number]
export type ListDisplay = 'dropdown' | 'radio' | 'checkbox'
export type LogicCompare = 'eq' | 'neq'
export type LogicActionType = 'hide_step' | 'show_step' | 'hide_item' | 'show_item'

export interface LogicAction {
  type: LogicActionType
  target: string
}

export interface LogicCondition {
  value: unknown
  compare: LogicCompare
  actions: LogicAction[]
}

export interface FormLogic {
  source: string
  conditions: LogicCondition[]
}

interface MetaBase {
  required?: boolean
}

export interface TextMeta extends MetaBase {
  minlength?: number
  maxlength?: number
  textarea?: boolean
}

export interface NumberMeta extends MetaBase {
  min?: number
  max?: number
}

export interface ListMeta extends MetaBase {
  type?: ListDisplay
  items?: Array<{ value: string; label: string }>
}

export interface DynamicListMeta extends MetaBase {
  dynamic_list_id?: string
  fields?: Array<{ id: string; label: string; key?: string }>
}

interface FormItemBase {
  id: string
  step: string
  title: string
  key: string
  readonly?: boolean
  hide?: boolean
  logic?: { conditions: LogicCondition[] }
}

export type FormItem = FormItemBase &
  (
    | { type: 'text' | 'note'; meta?: TextMeta }
    | { type: 'number'; meta?: NumberMeta }
    | { type: 'list'; meta?: ListMeta }
    | { type: 'dynamic_list'; meta?: DynamicListMeta }
    | { type: 'checkbox' | 'date' | 'payment'; meta?: MetaBase }
  )

export interface FormStep {
  id: string
  title: string
  desc?: string
  repeatable?: boolean
  hide?: boolean
}

export type SignatureSource = 'record' | 'field'

export interface FormSignature {
  type: SignatureSource
  value: string
  label: string
}

export interface FormSchema {
  steps: FormStep[]
  items: FormItem[]
  logic?: FormLogic[]
  signatures?: FormSignature[]
}

export interface FormAnswerItem {
  item_id: string
  value: unknown
  label?: string
  date?: string | null
  parameters?: Record<string, unknown>
}

export interface FormAnswerGroup {
  group_id: string
  step_id: string
  order: number
  items: FormAnswerItem[]
}

export interface FormAnswers {
  steps: FormAnswerGroup[]
}
