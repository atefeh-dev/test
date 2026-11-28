import { computed, ref, shallowRef } from 'vue'
import { useAction } from '@/core/composables/useAction'
import {
  documentApi,
  DOCUMENT_STEPS,
  effectiveProgress,
  isStepEnabled,
  previousStep,
  progressAfter,
  startingStep,
  type DocumentDetail,
  type DocumentInput,
  type DocumentStep,
} from '@/modules/document'
import type { FormAnswers } from '@/modules/form'
import { useWorkspaceStore } from '@/modules/workspace'

export function useDocumentWizard(documentId: string) {
  const workspace = useWorkspaceStore()
  const detail = shallowRef<DocumentDetail | null>(null)
  const step = ref<DocumentStep>('form')
  const progress = ref(2)

  const completed = computed(() => detail.value?.document.status === 'completed')
  const enabled = (target: DocumentStep) => isStepEnabled(target, progress.value)

  const merge = (changes: Partial<DocumentDetail['document']>) => {
    detail.value = { ...detail.value!, document: { ...detail.value!.document, ...changes } }
  }

  const load = useAction(async () => {
    const loaded = await documentApi.detail(workspace.selectedSlug!, documentId)

    detail.value = loaded
    progress.value = effectiveProgress(loaded.document.progress)
    step.value = startingStep(loaded.document.progress)
  })

  const go = (target: DocumentStep) => {
    if (enabled(target)) step.value = target
  }

  const back = () => {
    const previous = previousStep(step.value)
    if (previous) step.value = previous
  }

  const advance = useAction(async (from: DocumentStep) => {
    const target = progressAfter(from, progress.value)

    if (target > progress.value) {
      merge(await documentApi.update(workspace.selectedSlug!, documentId, { progress: target }))
      progress.value = target
    }

    step.value = DOCUMENT_STEPS[DOCUMENT_STEPS.indexOf(from) + 1] ?? from
  })

  const updateDetails = useAction(async (data: DocumentInput) => {
    merge(await documentApi.update(workspace.selectedSlug!, documentId, data))
  })

  const saveForm = useAction(async (answers: FormAnswers) => {
    await documentApi.saveFormData(
      workspace.selectedSlug!,
      detail.value!.document.instance_id,
      answers,
    )
    detail.value = { ...detail.value!, form: { ...detail.value!.form, data: answers } }
  })

  void load.run()

  return {
    documentId,
    detail,
    step,
    progress,
    completed,
    enabled,
    load,
    go,
    back,
    advance,
    updateDetails,
    saveForm,
  }
}

export type DocumentWizard = ReturnType<typeof useDocumentWizard>
