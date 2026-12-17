const errorListeners = new Set()
const unauthorizedListeners = new Set()

export function subscribeApiError(listener) {
  errorListeners.add(listener)
  return () => errorListeners.delete(listener)
}

export function emitApiError(event) {
  for (const listener of errorListeners) {
    try {
      listener(event)
    } catch {
      // Isolate listener errors
    }
  }
}

export function subscribeUnauthorized(listener) {
  unauthorizedListeners.add(listener)
  return () => unauthorizedListeners.delete(listener)
}

export function emitUnauthorized(event) {
  for (const listener of unauthorizedListeners) {
    try {
      listener(event)
    } catch {
      // Isolate listener errors
    }
  }
}

export function classifyApiError(error) {
  if (error?.code === 'ERR_CANCELED' || error?.name === 'CanceledError') {
    return {
      status: null,
      isUnauthorized: false,
      shouldToast: false,
      severity: 'info',
      message: '',
    }
  }
  const suppressed = Boolean(error?.config?.suppressGlobalErrorToast)
  const status = error?.response?.status ?? null
  const apiMessage =
    typeof error?.apiMessage === 'string' && error.apiMessage.trim()
      ? error.apiMessage.trim()
      : null

  if (status === 401) {
    return {
      status: 401,
      isUnauthorized: true,
      shouldToast: !suppressed,
      severity: 'warning',
      message: 'Your session has expired. Please sign in again.',
    }
  }

  if (status === 403) {
    return {
      status: 403,
      isUnauthorized: false,
      shouldToast: !suppressed,
      severity: 'error',
      message:
        apiMessage || 'You do not have permission to perform this action.',
    }
  }

  if (status === 429) {
    return {
      status: 429,
      isUnauthorized: false,
      shouldToast: !suppressed,
      severity: 'warning',
      message:
        apiMessage || 'Too many requests. Please wait a moment and try again.',
    }
  }

  if (status !== null && status >= 500) {
    return {
      status,
      isUnauthorized: false,
      shouldToast: !suppressed,
      severity: 'error',
      message:
        apiMessage || 'Server error occurred. Please try again in a moment.',
    }
  }

  if (status === null) {
    return {
      status: null,
      isUnauthorized: false,
      shouldToast: !suppressed,
      severity: 'error',
      message: 'Network error. Please check your connection or backend status.',
    }
  }

  return {
    status,
    isUnauthorized: false,
    shouldToast: false,
    severity: 'error',
    message: apiMessage || 'Request failed.',
  }
}
