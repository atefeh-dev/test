import { defineModule } from '@/core/module'
import { useDynamicListStore } from '@/modules/dynamic-list'
import { useWorkspaceStore } from '@/modules/workspace'
import en from './locales/en.json'
import fa from './locales/fa.json'
import { RecordRoute } from './names'
import { recordRoutes } from './routes'

export default function record() {
  return defineModule({
    id: 'record',
    requires: ['workspace', 'dynamic-list'],
    routes: { workspace: recordRoutes },
    navigation: [
      () =>
        useDynamicListStore().activeLists.map((list) => ({
          id: `record.${list.slug}`,
          text: list.name,
          placement: 'main' as const,
          icon: 'database' as const,
          group: { label: 'record.group', icon: 'database' as const },
          order: 50,
          to: () => {
            const workspace = useWorkspaceStore().selectedSlug
            return workspace
              ? { name: RecordRoute.Index, params: { workspace, list: list.slug } }
              : null
          },
        })),
    ],
    locales: { en, fa },
  })
}

export { RecordRoute } from './names'
