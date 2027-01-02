export const LOAD_ERROR_MARK = 'router-load-error-reloaded'

interface LoadErrorDeps {
  storage: Storage
  online: boolean
  assign: (href: string) => void
  notify: (error: unknown) => void
}

export function handleLoadError(error: unknown, href: string, deps: LoadErrorDeps) {
  const { storage, online, assign, notify } = deps
  if (online && storage.getItem(LOAD_ERROR_MARK) === null) {
    storage.setItem(LOAD_ERROR_MARK, '1')
    assign(href)
    return
  }
  notify(error)
}

export function clearLoadErrorMark(storage: Storage) {
  storage.removeItem(LOAD_ERROR_MARK)
}
