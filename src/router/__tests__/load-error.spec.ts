import { beforeEach, describe, expect, it, vi } from 'vitest'
import { clearLoadErrorMark, handleLoadError } from '@/router/load-error'

const error = new Error('Failed to fetch dynamically imported module')

function deps(online = true) {
  return {
    storage: sessionStorage,
    online,
    assign: vi.fn<(href: string) => void>(),
    notify: vi.fn<(error: unknown) => void>(),
  }
}

describe('handleLoadError', () => {
  beforeEach(() => sessionStorage.clear())

  it('opens the address with a full page load on the first failure while online', () => {
    const d = deps()

    handleLoadError(error, '/en/account', d)

    expect(d.assign).toHaveBeenCalledWith('/en/account')
    expect(d.notify).not.toHaveBeenCalled()
  })

  it('notifies and does not open again when the failure repeats after a reload', () => {
    const d = deps()

    handleLoadError(error, '/en/account', d)
    handleLoadError(error, '/en/account', d)

    expect(d.assign).toHaveBeenCalledTimes(1)
    expect(d.notify).toHaveBeenCalledWith(error)
  })

  it('notifies and does not open when offline', () => {
    const d = deps(false)

    handleLoadError(error, '/en/account', d)

    expect(d.assign).not.toHaveBeenCalled()
    expect(d.notify).toHaveBeenCalledWith(error)
  })

  it('opens again on a new failure after a navigation that ended well', () => {
    const d = deps()

    handleLoadError(error, '/en/account', d)
    clearLoadErrorMark(sessionStorage)
    handleLoadError(error, '/en/account', d)

    expect(d.assign).toHaveBeenCalledTimes(2)
    expect(d.notify).not.toHaveBeenCalled()
  })
})
