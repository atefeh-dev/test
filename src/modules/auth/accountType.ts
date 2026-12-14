import { ACCOUNT_TYPES, type AccountType } from './types'

/** Whether an account is on `minimum` or a bigger plan. An unknown account type is on none. */
export const accountTypeAtLeast = (type: AccountType | null | undefined, minimum: AccountType) =>
  type != null && ACCOUNT_TYPES.indexOf(type) >= ACCOUNT_TYPES.indexOf(minimum)
