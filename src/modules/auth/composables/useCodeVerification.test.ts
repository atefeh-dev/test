import { beforeEach, describe, expect, it, vi } from 'vitest'
import { ApiError } from '@/core/api'
import { authApi } from '../api'
import { useCodeVerification } from './useCodeVerification'

vi.mock('../api', () => ({
  authApi: { requestCode: vi.fn(), verifyCode: vi.fn() },
}))

beforeEach(() => vi.clearAllMocks())

describe('useCodeVerification', () => {
  it('moves to the verify step after a code is requested', async () => {
    vi.mocked(authApi.requestCode).mockResolvedValue({ token: 'request-token' })
    const flow = useCodeVerification('register')

    await flow.requestCode('a@b.c')

    expect(authApi.requestCode).toHaveBeenCalledWith({ identifier: 'a@b.c', action: 'register' })
    expect(flow.step.value).toBe('verify')
    expect(flow.identifier.value).toBe('a@b.c')
  })

  it('stays on the request step and exposes the error when requesting fails', async () => {
    vi.mocked(authApi.requestCode).mockRejectedValue(new ApiError('Too many requests', 'http', 429))
    const flow = useCodeVerification('recovery')

    await flow.requestCode('a@b.c')

    expect(flow.step.value).toBe('request')
    expect(flow.error.value?.status).toBe(429)
  })

  it('returns the verified token and allows changing the contact', async () => {
    vi.mocked(authApi.requestCode).mockResolvedValue({ token: 'request-token' })
    vi.mocked(authApi.verifyCode).mockResolvedValue({ token: 'verified-token' })
    const flow = useCodeVerification('register')
    await flow.requestCode('a@b.c')

    await expect(flow.verifyCode('1234')).resolves.toBe('verified-token')
    expect(authApi.verifyCode).toHaveBeenCalledWith({ token: 'request-token', code: '1234' })

    flow.changeContact()
    expect(flow.step.value).toBe('request')
    expect(flow.error.value).toBeNull()
  })

  it('returns null for a wrong code', async () => {
    vi.mocked(authApi.requestCode).mockResolvedValue({ token: 't' })
    vi.mocked(authApi.verifyCode).mockRejectedValue(new ApiError('Wrong code', 'http', 422))
    const flow = useCodeVerification('register')
    await flow.requestCode('a@b.c')

    await expect(flow.verifyCode('0000')).resolves.toBeNull()
    expect(flow.error.value?.message).toBe('Wrong code')
  })
})
