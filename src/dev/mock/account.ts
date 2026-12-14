// The account type of the mocked user. The `dev` layer may not import the auth module, so the
// five types are repeated here; the app's own `ACCOUNT_TYPES` decides what they mean.

export const ACCOUNT_TYPES = ['free', 'lite', 'pro', 'business', 'administrator'] as const
export type MockAccountType = (typeof ACCOUNT_TYPES)[number]

/** Ali Hariri's account type: an administrator, the account with every state of the sidebar. */
export const DEFAULT_ACCOUNT_TYPE: MockAccountType = 'administrator'

const STORAGE_KEY = 'doclast.mock-account-type'

const isAccountType = (value: unknown): value is MockAccountType =>
  ACCOUNT_TYPES.includes(value as MockAccountType)

let current: MockAccountType = DEFAULT_ACCOUNT_TYPE

/**
 * `?plan=lite` in the address picks the account type, and the tab remembers it. Without one the
 * tab keeps its last choice, and a new tab gets the default.
 */
export function resolveAccountType(): MockAccountType {
  let chosen: unknown = new URLSearchParams(window.location.search).get('plan')

  try {
    if (isAccountType(chosen)) sessionStorage.setItem(STORAGE_KEY, chosen)
    else chosen = sessionStorage.getItem(STORAGE_KEY)
  } catch {
    // session storage unavailable: only the address chooses
  }

  current = isAccountType(chosen) ? chosen : DEFAULT_ACCOUNT_TYPE

  return current
}

export const getAccountType = () => current

/** Whether the mocked account is on `minimum` or a bigger plan. */
export const atLeast = (minimum: MockAccountType) =>
  ACCOUNT_TYPES.indexOf(current) >= ACCOUNT_TYPES.indexOf(minimum)
