import { computed, onMounted, ref, shallowRef, watch } from 'vue'
import { useAction } from '@/core/composables/useAction'
import { documentApi, type ExportPreview, type PdfPreview } from '@/modules/document'
import { useWorkspaceStore } from '@/modules/workspace'

const editKey = (exportId: string, index: number) => `${exportId}:${index}`

export function useExportPreviews(documentId: string) {
  const workspace = useWorkspaceStore()
  const exports = shallowRef<ExportPreview[]>([])
  const selected = ref(0)
  const edits = ref<Record<string, string>>({})
  const pdfs = ref<Record<string, PdfPreview>>({})

  const current = computed(() => exports.value[selected.value] ?? null)
  const sections = computed(() => current.value?.content.sections ?? [])
  const isPdfTemplate = computed(
    () => current.value?.type === 'pdf_template' && sections.value.length === 0,
  )
  const pdf = computed(() => (current.value ? pdfs.value[current.value.id] : undefined))
  const isFirst = computed(() => selected.value === 0)
  const isLast = computed(() => selected.value >= exports.value.length - 1)

  const contentOf = (index: number) =>
    edits.value[editKey(current.value!.id, index)] ?? sections.value[index]?.content ?? ''

  const edit = (index: number, content: string) => {
    edits.value = { ...edits.value, [editKey(current.value!.id, index)]: content }
  }

  const load = useAction(async () => {
    exports.value = await documentApi.exportPreviews(workspace.selectedSlug!, documentId)
    selected.value = 0
    edits.value = {}
  })

  const loadPdf = useAction(async () => {
    const target = current.value

    if (!target || !isPdfTemplate.value || pdfs.value[target.id]) return

    pdfs.value = {
      ...pdfs.value,
      [target.id]: await documentApi.pdfPreview(workspace.selectedSlug!, documentId, target.id),
    }
  })

  const save = useAction(async () => {
    const payload = exports.value.map((entry) => ({
      id: entry.id,
      content: entry.content.sections?.length
        ? {
            ...entry.content,
            sections: entry.content.sections.map((section, index) => ({
              ...section,
              content: edits.value[editKey(entry.id, index)] ?? section.content ?? '',
            })),
          }
        : entry.content,
    }))

    await documentApi.saveExports(workspace.selectedSlug!, documentId, payload)
  })

  const select = (index: number) => {
    if (index >= 0 && index < exports.value.length) selected.value = index
  }

  watch(current, () => void loadPdf.run())
  onMounted(() => void load.run())

  return {
    exports,
    selected,
    current,
    sections,
    isPdfTemplate,
    pdf,
    isFirst,
    isLast,
    contentOf,
    edit,
    select,
    load,
    loadPdf,
    save,
  }
}
