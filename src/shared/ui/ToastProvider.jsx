import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Alert, Snackbar } from '@mui/material'

import { subscribeApiError } from '@/shared/api/apiEvents.js'
import { ToastContext } from '@/shared/ui/useToast.js'

const DEDUPE_WINDOW_MS = 2500

export default function ToastProvider({ children }) {
  const [toast, setToast] = useState(null)
  const lastShownRef = useRef({ key: '', timestamp: 0 })
  const nextIdRef = useRef(0)

  const showToast = useCallback(({ message, severity = 'info' }) => {
    if (!message) return
    const key = `${severity}:${message}`
    const now = Date.now()
    if (
      lastShownRef.current.key === key &&
      now - lastShownRef.current.timestamp < DEDUPE_WINDOW_MS
    ) {
      return
    }
    lastShownRef.current = { key, timestamp: now }
    nextIdRef.current += 1
    setToast({ id: nextIdRef.current, message, severity })
  }, [])

  const showSuccess = useCallback(
    (message) => showToast({ message, severity: 'success' }),
    [showToast],
  )
  const showError = useCallback(
    (message) => showToast({ message, severity: 'error' }),
    [showToast],
  )
  const showWarning = useCallback(
    (message) => showToast({ message, severity: 'warning' }),
    [showToast],
  )
  const showInfo = useCallback(
    (message) => showToast({ message, severity: 'info' }),
    [showToast],
  )

  useEffect(() => {
    return subscribeApiError((event) => {
      if (event?.message) {
        showToast({
          message: event.message,
          severity: event.severity || 'error',
        })
      }
    })
  }, [showToast])

  const handleClose = (_, reason) => {
    if (reason === 'clickaway') return
    setToast(null)
  }

  const contextValue = useMemo(
    () => ({ showToast, showSuccess, showError, showWarning, showInfo }),
    [showToast, showSuccess, showError, showWarning, showInfo],
  )

  return (
    <ToastContext.Provider value={contextValue}>
      {children}
      <Snackbar
        key={toast?.id}
        open={Boolean(toast)}
        autoHideDuration={4500}
        onClose={handleClose}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
      >
        {toast ? (
          <Alert
            onClose={handleClose}
            severity={toast.severity}
            variant="filled"
            sx={{
              width: '100%',
              maxWidth: 420,
              fontWeight: 500,
              boxShadow: '0 12px 32px rgba(0, 0, 0, 0.45)',
            }}
          >
            {toast.message}
          </Alert>
        ) : undefined}
      </Snackbar>
    </ToastContext.Provider>
  )
}
