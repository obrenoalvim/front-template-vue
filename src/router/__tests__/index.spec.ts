import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { createPinia, setActivePinia } from 'pinia'
import router from '@/router'

function setBrowserLanguage(language: string) {
  Object.defineProperty(navigator, 'language', { configurable: true, value: language })
}

describe('router', () => {
  beforeEach(() => {
    localStorage.clear()
    setBrowserLanguage('en-US')
    setActivePinia(createPinia())
  })
  afterEach(() => {
    Reflect.deleteProperty(navigator, 'language')
  })

  it.each(['/en/xyz', '/pt/a/b'])(
    'shows not-found for %s and keeps the address',
    async (address) => {
      await router.push(address)

      expect(router.currentRoute.value.name).toBe('not-found')
      expect(router.currentRoute.value.fullPath).toBe(address)
    },
  )

  it('redirects an address without locale to the detected one', async () => {
    await router.push('/xyz')

    expect(router.currentRoute.value.name).toBe('not-found')
    expect(router.currentRoute.value.fullPath).toBe('/en/xyz')
  })

  it('redirects login to the detected locale', async () => {
    await router.push('/login')

    expect(router.currentRoute.value.name).toBe('login')
    expect(router.currentRoute.value.fullPath).toBe('/en/login')
  })

  it('keeps the query and hash when redirecting without locale', async () => {
    await router.push('/reset-password?token=abc#top')

    expect(router.currentRoute.value.name).toBe('reset-password')
    expect(router.currentRoute.value.fullPath).toBe('/en/reset-password?token=abc#top')
  })
})
