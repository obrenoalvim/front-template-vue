import { defineStore } from 'pinia'
import { ApiError, api, refreshWithToken, setAuthToken, setRefreshHandler } from '@/lib/api-client'

export interface User {
  id: number
  name: string
  email: string
  email_verified_at: string | null
  role: 'user' | 'admin'
}

const TOKEN_KEY = 'auth_token'
const REFRESH_TOKEN_KEY = 'auth_refresh_token'
const STORAGE_SYNC_MS = 300

export const useAuthStore = defineStore('auth', {
  state: () => ({
    user: null as User | null,
    token: localStorage.getItem(TOKEN_KEY) as string | null,
    refreshToken: localStorage.getItem(REFRESH_TOKEN_KEY) as string | null,
  }),

  getters: {
    isAuthenticated: (state) => state.token !== null,
  },

  actions: {
    init() {
      if (this.token) setAuthToken(this.token)
      setRefreshHandler(() => this.refreshSession())
    },

    setSession(user: User, accessToken: string, refreshToken: string) {
      this.user = user
      this.setTokens(accessToken, refreshToken)
    },

    setTokens(accessToken: string, refreshToken: string) {
      this.token = accessToken
      this.refreshToken = refreshToken
      localStorage.setItem(TOKEN_KEY, accessToken)
      localStorage.setItem(REFRESH_TOKEN_KEY, refreshToken)
      setAuthToken(accessToken)
    },

    /** Registered as the api-client's 401 handler — not called directly elsewhere. */
    async refreshSession(): Promise<string | null> {
      const renew = async (refused?: string): Promise<string | null> => {
        const storedRefreshToken = localStorage.getItem(REFRESH_TOKEN_KEY)
        if (!storedRefreshToken || storedRefreshToken === refused) {
          if (this.refreshToken) this.clearSession()
          return null
        }
        try {
          const { accessToken, refreshToken } = await refreshWithToken(storedRefreshToken)
          this.setTokens(accessToken, refreshToken)
          return accessToken
        } catch (error) {
          if (!(error instanceof ApiError) || ![401, 403].includes(error.status)) return null
          if (refused) {
            this.clearSession()
            return null
          }
          await new Promise((resolve) => setTimeout(resolve, STORAGE_SYNC_MS))
          return renew(storedRefreshToken)
        }
      }
      return navigator.locks ? navigator.locks.request('auth-refresh', () => renew()) : renew()
    },

    async register(payload: {
      name: string
      email: string
      password: string
      password_confirmation: string
    }) {
      const { user, accessToken, refreshToken } = await api.post<{
        user: User
        accessToken: string
        refreshToken: string
      }>('/api/auth/register', payload)
      this.setSession(user, accessToken, refreshToken)
    },

    async login(payload: { email: string; password: string }) {
      const { user, accessToken, refreshToken } = await api.post<{
        user: User
        accessToken: string
        refreshToken: string
      }>('/api/auth/login', payload)
      this.setSession(user, accessToken, refreshToken)
    },

    async logout() {
      if (this.token) {
        await api
          .post('/api/auth/logout', { refresh_token: this.refreshToken })
          .catch(() => undefined)
      }
      this.clearSession()
    },

    clearSession() {
      this.user = null
      this.token = null
      this.refreshToken = null
      localStorage.removeItem(TOKEN_KEY)
      localStorage.removeItem(REFRESH_TOKEN_KEY)
      setAuthToken(null)
    },

    async fetchMe() {
      const { user } = await api.get<{ user: User }>('/api/account')
      this.user = user
      return user
    },

    async forgotPassword(email: string) {
      return api.post<{ message: string }>('/api/auth/forgot-password', { email })
    },

    async resetPassword(payload: {
      email: string
      token: string
      password: string
      password_confirmation: string
    }) {
      return api.post<{ message: string }>('/api/auth/reset-password', payload)
    },

    async changePassword(payload: {
      current_password: string
      password: string
      password_confirmation: string
    }) {
      return api.put<{ message: string }>('/api/account/password', payload)
    },

    async deleteAccount(password: string) {
      await api.delete('/api/account', { password })
      this.clearSession()
    },
  },
})
