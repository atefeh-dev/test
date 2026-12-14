import type { RouteLocationRaw } from 'vue-router'
import type { IconName } from '@/ui'

/** The actions the page offers, one per row. Copy lives under `start_here.actions.<id>`. */
export type StartHereActionId = 'templates' | 'document' | 'individual' | 'organization' | 'invoice'

export interface StartHereAction {
  id: StartHereActionId
  icon: IconName
}

/** Where an action leads. `null` (for example no workspace yet) means it leads nowhere for now. */
export type StartHereTarget = () => RouteLocationRaw | null

export interface StartHereVideo {
  id: string
  image: string
}
