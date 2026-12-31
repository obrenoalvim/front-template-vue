import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { createPinia, setActivePinia } from 'pinia'
import { api } from '@/lib/api-client'
import { useAuthStore } from './auth'

function expiredSession() {
  localStorage.setItem('auth_token', 'expired')
  localStorage.setItem('auth_refresh_token', 'old-refresh')
  setActivePinia(createPinia())
  const auth = useAuthStore()
  auth.init()
  return auth
}

describe('auth store with an expired access token', () => {
  beforeEach(() => localStorage.clear())
  afterEach(() => vi.unstubAllGlobals())

  it('ends the session when the refresh token was rejected too', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn<typeof fetch>(async () => new Response('{}', { status: 401 })),
    )
    const auth = expiredSession()

    await expect(api.get('/api/account')).rejects.toMatchObject({ status: 401 })

    expect(auth.isAuthenticated).toBe(false)
    expect(localStorage.getItem('auth_refresh_token')).toBeNull()
  })

  it('keeps the session when the refresh could not reach the server', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn<typeof fetch>(async (url) => {
        if (String(url).endsWith('/api/auth/refresh')) throw new TypeError('Failed to fetch')
        return new Response('{}', { status: 401 })
      }),
    )
    const auth = expiredSession()

    await expect(api.get('/api/account')).rejects.toMatchObject({ status: 401 })

    expect(auth.refreshToken).toBe('old-refresh')
  })
})
