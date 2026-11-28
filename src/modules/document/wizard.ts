export const DOCUMENT_STEPS = ['template', 'form', 'review', 'preview', 'document'] as const

export type DocumentStep = (typeof DOCUMENT_STEPS)[number]

export const stepNumber = (step: DocumentStep): number => DOCUMENT_STEPS.indexOf(step) + 1

export const effectiveProgress = (progress: number | null | undefined): number =>
  Math.min(DOCUMENT_STEPS.length, Math.max(2, progress ?? 2))

export function startingStep(progress: number | null | undefined): DocumentStep {
  switch (progress) {
    case 1:
      return 'template'
    case 3:
      return 'review'
    case 4:
      return 'preview'
    case 5:
      return 'document'
    default:
      return 'form'
  }
}

export const isStepEnabled = (step: DocumentStep, progress: number | null | undefined): boolean =>
  step === 'template' || stepNumber(step) <= effectiveProgress(progress)

export const nextStep = (step: DocumentStep): DocumentStep | null =>
  DOCUMENT_STEPS[DOCUMENT_STEPS.indexOf(step) + 1] ?? null

export const previousStep = (step: DocumentStep): DocumentStep | null =>
  DOCUMENT_STEPS[DOCUMENT_STEPS.indexOf(step) - 1] ?? null

export const progressAfter = (step: DocumentStep, current: number | null | undefined): number =>
  Math.min(DOCUMENT_STEPS.length, Math.max(effectiveProgress(current), stepNumber(step) + 1))
