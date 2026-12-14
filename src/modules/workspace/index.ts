import { defineModule } from '@/core/module'
import { onSessionEnded } from '@/modules/auth'
import { installWorkspaceGuard } from './guards'
import en from './locales/en.json'
import fa from './locales/fa.json'
import { WorkspaceRoute } from './names'
import { workspaceRoutes } from './routes'
import { useWorkspaceStore } from './store'

export default function workspace() {
  return defineModule({
    id: 'workspace',
    identity: () => {
      const workspace = useWorkspaceStore().selected

      return workspace
        ? { workspace: { name: workspace.name, logo: workspace.logo_url ?? undefined } }
        : {}
    },
    requires: ['auth'],
    areas: { workspace: { parent: 'panel', path: 'workspace/:workspace' } },
    routes: { workspace: workspaceRoutes },
    navigation: [
      {
        id: 'workspace.dashboard',
        label: 'workspace.dashboard.link',
        placement: 'main',
        icon: 'squares-four',
        order: 10,
        to: () => {
          const slug = useWorkspaceStore().selectedSlug
          return slug ? { name: WorkspaceRoute.Dashboard, params: { workspace: slug } } : null
        },
      },
    ],
    locales: { en, fa },
    setup({ router }) {
      installWorkspaceGuard(router)
      onSessionEnded(() => useWorkspaceStore().reset())
    },
  })
}

export { WorkspaceRoute } from './names'
export { useWorkspaceStore } from './store'
