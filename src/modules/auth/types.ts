/** What the user has bought, from the smallest plan up. `administrator` is the staff account. */
export const ACCOUNT_TYPES = ['free', 'lite', 'pro', 'business', 'administrator'] as const
export type AccountType = (typeof ACCOUNT_TYPES)[number]

export interface User {
  id: string
  first_name: string
  last_name: string
  full_name: string
  email: string | null
  phone?: string | null
  email_verified_at: string | null
  profile_completed_at: string | null
  selected_workspace_id?: string
  /** Assumed backend field: the plan this account is on. Missing means unknown, which gates nothing in. */
  account_type?: AccountType
  is_master: boolean
  created_at: string
  updated_at: string
}

export type CodeAction = 'register' | 'recovery'
export type ContactType = 'email' | 'phone'

export interface TokenResponse {
  token: string
}

export interface RequestCodeData {
  identifier: string
  action: CodeAction
}

export interface VerifyCodeData {
  token: string
  code: string
}

export interface CompleteProfileData {
  token: string
  first_name: string
  last_name: string
  password: string
  password_confirmation: string
  workspace_name: string
  workspace_slug: string
}

export interface LoginData {
  identifier: string
  password: string
}

export interface PasswordResetData {
  token: string
  password: string
  password_confirmation: string
}

export interface SessionResponse {
  status: 'authenticated'
  token: string
  user: User
}

export interface LoginResponse {
  token?: string
  user?: User
  status?: 'authenticated' | 'pending_profile'
  needs_profile_completion?: boolean
}

export interface UpdateProfileData {
  first_name: string
  last_name: string
}

export interface ChangePasswordData {
  current_password: string
  password: string
  password_confirmation: string
}

export interface RequestContactCodeData {
  type: ContactType
  value: string
}

export interface InvitationResponse {
  email: string | null
  phone?: string | null
  first_name: string
  last_name: string
  token: string
}

export interface PendingProfile {
  token: string
  contact: string
  firstName?: string
  lastName?: string
  invitation?: boolean
}
