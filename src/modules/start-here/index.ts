import { defineModule } from '@/core/module'
import { startHereConfig, type StartHereOptions } from './config'
import en from './locales/en.json'
import fa from './locales/fa.json'
import { StartHereRoute } from './names'
import { startHereRoutes } from './routes'
import { inWorkspace } from './targets'

export default function startHere(options: Partial<StartHereOptions> = {}) {
  return defineModule({
    id: 'start-here',
    requires: ['auth', 'workspace'],
    routes: { workspace: startHereRoutes },
    navigation: [
      {
        id: 'start-here.index',
        label: 'start_here.nav',
        placement: 'main',
        icon: 'hand-waving',
        section: 'primary',
        tone: 'brand',
        order: 5,
        to: inWorkspace(StartHereRoute.Index),
      },
    ],
    locales: { en, fa },
    setup() {
      startHereConfig.set(options)
    },
  })
}

export { StartHereRoute } from './names'
export { inWorkspace } from './targets'
export type { StartHereActionId, StartHereTarget } from './types'
