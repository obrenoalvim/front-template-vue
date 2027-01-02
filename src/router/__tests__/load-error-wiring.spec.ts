import { beforeAll, beforeEach, describe, expect, it, vi } from 'vitest'
import { createPinia, setActivePinia } from 'pinia'
import { toastError } from '@/lib/toast'
import router from '@/router'
import { LOAD_ERROR_MARK } from '@/router/load-error'

vi.mock('@/lib/toast', () => ({ toastError: vi.fn<(error: unknown) => void>() }))

describe('router load error wiring', () => {
  beforeAll(() => {
    router.addRoute({
      path: '/:locale(en|pt)/broken',
      name: 'broken',
      component: () => Promise.reject(new Error('x')),
    })
  })
  beforeEach(() => {
    sessionStorage.clear()
    vi.mocked(toastError).mockClear()
    setActivePinia(createPinia())
  })

  it('notifies when a view file fails again after the reload', async () => {
    sessionStorage.setItem(LOAD_ERROR_MARK, '1')

    await router.push('/en/broken').catch(() => undefined)

    expect(toastError).toHaveBeenCalledWith(expect.any(Error))
  })
})
