import { defineModule } from '@/core/module'
import { useAuthStore } from '@/modules/auth'
import { useWorkspaceStore } from '@/modules/workspace'
import en from './locales/en.json'
import fa from './locales/fa.json'
import { TemplateRoute } from './names'
import { templateRoutes } from './routes'

export default function templateManager() {
  return defineModule({
    id: 'template-manager',
    requires: ['auth', 'workspace', 'template', 'form', 'form-editor'],
    routes: { workspace: templateRoutes },
    navigation: [
      {
        id: 'template-manager.index',
        label: 'template.nav',
        placement: 'main',
        icon: 'stack',
        order: 40,
        visible: () => useAuthStore().isMaster,
        to: () => {
          const workspace = useWorkspaceStore().selectedSlug
          return workspace ? { name: TemplateRoute.Index, params: { workspace } } : null
        },
      },
    ],
    locales: { en, fa },
  })
}

export { TemplateRoute } from './names'
export { registerTemplateTab, templateTabs } from './tabs'
export type { TemplateTab } from './tabs'
