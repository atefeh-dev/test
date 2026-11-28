import { defineModule } from '@/core/module'
import { useAuthStore } from '@/modules/auth'

export const adminOnly = () => useAuthStore().isMaster

export default function admin() {
  return defineModule({
    id: 'admin',
    requires: ['auth'],
    areas: { admin: { parent: 'panel', path: 'admin' } },
    areaMeta: { admin: { requiresMaster: true } },
  })
}
