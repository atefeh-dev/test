import { createModuleConfig } from '@/core/module'
import type { StartHereActionId, StartHereTarget } from './types'

export interface StartHereOptions {
  /**
   * Where each action leads. The product decides, because the targets are other modules' routes
   * and this module must not require them. An action without a target is still shown.
   */
  targets: Partial<Record<StartHereActionId, StartHereTarget>>
}

export const startHereConfig = createModuleConfig<StartHereOptions>({
  targets: {},
})
