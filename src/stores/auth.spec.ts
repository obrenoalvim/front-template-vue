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

  it('renews with the refresh token another tab stored', async () => {
    const fetchMock = vi.fn<typeof fetch>(async (url) => {
      if (String(url).endsWith('/api/auth/refresh')) {
        return new Response(JSON.stringify({ accessToken: 'fresh', refreshToken: 'newer' }))
      }
      return new Response('{}', { status: 401 })
    })
    vi.stubGlobal('fetch', fetchMock)
    const auth = expiredSession()
    localStorage.setItem('auth_refresh_token', 'new')

    await expect(auth.refreshSession()).resolves.toBe('fresh')

    expect(fetchMock).toHaveBeenCalledWith(
      expect.stringContaining('/api/auth/refresh'),
      expect.objectContaining({
        headers: expect.objectContaining({ Authorization: 'Bearer new' }),
      }),
    )
    expect(auth.isAuthenticated).toBe(true)
  })

  it('tries again with the token another tab saved while this one was being refused', async () => {
    const sent: string[] = []
    vi.stubGlobal(
      'fetch',
      vi.fn<typeof fetch>(async (_url, init) => {
        const token = new Headers(init?.headers).get('Authorization')!
        sent.push(token)
        if (token === 'Bearer new') {
          return new Response(JSON.stringify({ accessToken: 'fresh', refreshToken: 'newer' }))
        }
        localStorage.setItem('auth_refresh_token', 'new')
        return new Response('{}', { status: 401 })
      }),
    )
    const auth = expiredSession()

    await expect(auth.refreshSession()).resolves.toBe('fresh')

    expect(sent).toEqual(['Bearer old-refresh', 'Bearer new'])
    expect(auth.refreshToken).toBe('newer')
  })

  it('ends the session without calling the API when another tab signed out', async () => {
    const fetchMock = vi.fn<typeof fetch>(async () => new Response('{}', { status: 401 }))
    vi.stubGlobal('fetch', fetchMock)
    const auth = expiredSession()
    localStorage.clear()

    await expect(auth.refreshSession()).resolves.toBeNull()

    expect(fetchMock).not.toHaveBeenCalled()
    expect(auth.isAuthenticated).toBe(false)
  })
})
