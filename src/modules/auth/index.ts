import { configureApi } from '@/core/api'
import { defineModule } from '@/core/module'
import { authConfig, type AuthOptions } from './config'
import { sessionEnded } from './events'
import { installAuthGuards } from './guards'
import en from './locales/en.json'
import fa from './locales/fa.json'
import { AuthRoute } from './names'
import { panelRoutes, publicRoutes } from './routes'
import { endSession } from './session'
import { useAuthStore } from './store'
import './meta'

export default function auth(options: Partial<AuthOptions> = {}) {
  return defineModule({
    id: 'auth',
    // Who the shell shows in the sidebar's profile and the admin panel's header.
    identity: () => {
      const user = useAuthStore().user

      return user
        ? {
            user: {
              name: user.full_name || [user.first_name, user.last_name].filter(Boolean).join(' '),
              role: user.account_type ? `auth.account_type.${user.account_type}` : undefined,
            },
          }
        : {}
    },
    areaMeta: { panel: { requiresAuth: true } },
    routes: { public: publicRoutes, panel: panelRoutes },
    navigation: [
      {
        id: 'auth.profile',
        label: 'nav.profile',
        placement: 'account',
        icon: 'user-square',
        order: 10,
        to: () => ({ name: AuthRoute.Profile }),
      },
      {
        id: 'auth.sign-out',
        label: 'nav.sign_out',
        placement: 'account',
        icon: 'sign-out',
        order: 20,
        action: ({ router }) => endSession(router),
      },
    ],
    locales: { en, fa },
    setup({ router }) {
      authConfig.set(options)
      configureApi({
        getToken: () => useAuthStore().token,
        onUnauthorized: () => endSession(router, { remote: false }),
      })
      installAuthGuards(router)
    },
  })
}

export { AuthRoute } from './names'
export { REDIRECT_QUERY } from './redirect'
export { accountTypeAtLeast } from './accountType'
export { useAuthStore } from './store'
export type { AuthOptions } from './config'
export { ACCOUNT_TYPES } from './types'
export type { AccountType, User } from './types'
export const onSessionEnded = sessionEnded.on
