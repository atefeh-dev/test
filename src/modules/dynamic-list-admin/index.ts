import { defineModule } from '@/core/module'
import { adminOnly } from '@/modules/admin'
import en from './locales/en.json'
import fa from './locales/fa.json'
import { DynamicListAdminRoute } from './names'
import { adminRoutes } from './routes'

export default function dynamicListAdmin() {
  return defineModule({
    id: 'dynamic-list-admin',
    requires: ['admin', 'dynamic-list'],
    routes: { admin: adminRoutes },
    navigation: [
      {
        id: 'dynamic-list-admin.index',
        label: 'dynamic_list_admin.title',
        placement: 'admin',
        icon: 'database',
        group: { label: 'nav.system', icon: 'gear' },
        order: 10,
        to: () => ({ name: DynamicListAdminRoute.Index }),
        visible: adminOnly,
      },
    ],
    locales: { en, fa },
  })
}

export { DynamicListAdminRoute } from './names'
