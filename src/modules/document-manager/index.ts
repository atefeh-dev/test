import { defineModule } from '@/core/module'
import { useWorkspaceStore } from '@/modules/workspace'
import { documentConfig, type DocumentManagerOptions } from './config'
import en from './locales/en.json'
import fa from './locales/fa.json'
import { DocumentRoute } from './names'
import { documentRoutes } from './routes'

export default function documentManager(options: Partial<DocumentManagerOptions> = {}) {
  return defineModule({
    id: 'document-manager',
    requires: ['workspace', 'template', 'form', 'document'],
    routes: { workspace: documentRoutes },
    navigation: [
      {
        id: 'document-manager.index',
        label: 'document.title',
        placement: 'main',
        icon: 'files',
        order: 30,
        to: () => {
          const workspace = useWorkspaceStore().selectedSlug
          return workspace ? { name: DocumentRoute.Index, params: { workspace } } : null
        },
      },
    ],
    locales: { en, fa },
    setup() {
      documentConfig.set(options)
    },
  })
}

export { DocumentRoute } from './names'
export { documentSections, registerDocumentSection } from './sections'
export type { DocumentSection } from './sections'
export type { DocumentManagerOptions } from './config'
