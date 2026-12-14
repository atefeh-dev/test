import Cookies from 'js-cookie'
import { http } from '@/core/api/client'
import { resolveAccountType } from './account'
import { createMockAdapter } from './adapter'
import { TOKEN } from './fixtures'
import { fallback, routes } from './routes'

// The auth module's cookie and the key of the mock's own once-per-tab flag. The `dev` layer may not
// import the auth module, so the cookie's name is repeated here.
const TOKEN_COOKIE = 'doc_ack'
const SEEDED_KEY = 'doclast.mock-seeded'

export const isMockEnabled = () => import.meta.env.VITE_MOCK === 'true'

/**
 * Answers every request of the app from `fixtures.ts`, so it runs with no backend: `npm run dev:mock`.
 * The account type comes from `?plan=` (see `account.ts`). It also signs the user in, once per browser tab, so the app opens on a workspace. After signing
 * out the login screen stays, and any identifier and password signs back in.
 */
export function installMockApi({
  delay = 160,
  log = true,
}: { delay?: number; log?: boolean } = {}) {
  const accountType = resolveAccountType()

  http.defaults.adapter = createMockAdapter({
    routes,
    fallback,
    delay,
    onUnhandled: (method, path) => {
      if (log)
        console.info(`[mock] no fixture for ${method.toUpperCase()} /${path}: answered empty`)
    },
  })

  try {
    if (!sessionStorage.getItem(SEEDED_KEY)) {
      Cookies.set(TOKEN_COOKIE, TOKEN, { expires: 1, sameSite: 'lax' })
      sessionStorage.setItem(SEEDED_KEY, '1')
    }
  } catch {
    // session storage unavailable: the login screen is shown, and any credentials work
  }

  if (log) {
    console.info(`[mock] API mocked: no backend is called. Signed in as an ${accountType} account.`)
  }
}
