import { api, bearer, toFormData } from '@/core/api'
import type {
  ChangePasswordData,
  CompleteProfileData,
  InvitationResponse,
  LoginData,
  LoginResponse,
  PasswordResetData,
  RequestCodeData,
  RequestContactCodeData,
  SessionResponse,
  TokenResponse,
  UpdateProfileData,
  User,
  VerifyCodeData,
} from './types'

export const authApi = {
  requestCode: (data: RequestCodeData) => api.post<TokenResponse>('auth/request-code', data),
  verifyCode: (data: VerifyCodeData) => api.post<TokenResponse>('auth/verify-code', data),
  completeProfile: (data: CompleteProfileData) =>
    api.post<SessionResponse>('auth/complete-profile', data),

  login: (data: LoginData) => api.post<LoginResponse>('auth/login', data),
  logout: (token: string) => api.post('auth/logout', {}, { headers: bearer(token) }),
  resetPassword: (data: PasswordResetData) => api.post('auth/password/reset', data),

  googleRedirect: () => api.get<{ url: string }>('auth/social/google/redirect'),
  googleComplete: (token: string) =>
    api.post<LoginResponse>('auth/social/google/complete', { token }),

  verifyInvitation: (token: string) =>
    api.get<InvitationResponse>(`auth/invitation/verify/${encodeURIComponent(token)}`),

  updateProfile: (data: UpdateProfileData) =>
    api.put<{ user: User }>('auth/profile', data).then((response) => response.user),
  updateAvatar: (avatar: File) =>
    api
      .post<{ user: User }>('auth/profile/avatar', toFormData({ avatar }))
      .then((response) => response.user),
  changePassword: (data: ChangePasswordData) => api.post('auth/change-password', data),
  requestContactCode: (data: RequestContactCodeData) =>
    api.post<TokenResponse>('auth/profile/contact/request-code', data),
  verifyContactCode: (data: VerifyCodeData) =>
    api
      .post<{ user: User }>('auth/profile/contact/verify-code', data)
      .then((response) => response.user),
}
