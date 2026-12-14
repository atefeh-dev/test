import { defineModule } from '@/core/module'
import { useDynamicListStore } from '@/modules/dynamic-list'
import { useWorkspaceStore } from '@/modules/workspace'
import type { IconName } from '@/ui'
import en from './locales/en.json'
import fa from './locales/fa.json'
import { RecordRoute } from './names'
import { recordRoutes } from './routes'

// The icon of the lists the product ships with, by slug; any other list gets the database icon.
const LIST_ICONS: Record<string, IconName> = {
  people: 'address-book-tabs',
  companies: 'building-office',
  products: 'package',
  services: 'briefcase',
  'government-list': 'list-bullets',
}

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
          icon: LIST_ICONS[list.slug] ?? ('database' as const),
          section: 'lists' as const,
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
