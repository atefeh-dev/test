import { useWorkspaceStore } from '@/modules/workspace'
import type { StartHereTarget } from './types'

/** A target on a route of the workspace area, for the selected workspace. */
export const inWorkspace =
  (name: string): StartHereTarget =>
  () => {
    const workspace = useWorkspaceStore().selectedSlug

    return workspace ? { name, params: { workspace } } : null
  }
