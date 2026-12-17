import { createContext, useContext } from 'react'

export const ToastContext = createContext({
  showToast: () => {},
  showSuccess: () => {},
  showError: () => {},
  showWarning: () => {},
  showInfo: () => {},
})

export function useToast() {
  return useContext(ToastContext)
}
