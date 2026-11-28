import { createModuleConfig } from '@/core/module'
import type { ContactType } from './types'

export interface AuthOptions {
  identifiers: ContactType[]
  googleLogin: boolean
}

export const authConfig = createModuleConfig<AuthOptions>({
  identifiers: ['email', 'phone'],
  googleLogin: false,
})

export const identifierLabelKey = () => {
  const identifiers = authConfig.get().identifiers

  if (identifiers.length > 1) return 'label.email_or_phone'
  return identifiers[0] === 'phone' ? 'label.phone' : 'label.email'
}
