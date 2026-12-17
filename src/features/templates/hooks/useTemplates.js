import { useCallback, useEffect, useState } from 'react'
import { getTemplates } from '@/shared/api/apiConfig.js'

export function useTemplates(scope = 'all', type = '') {
  const [refreshTick, setRefreshTick] = useState(0)
  const requestKey = `${scope}:${type}:${refreshTick}`

  const [state, setState] = useState({
    loadedKey: null,
    templates: [],
    error: false,
  })

  useEffect(() => {
    let active = true
    getTemplates({ scope, type: type || undefined })
      .then((res) => {
        if (!active) return
        setState({
          loadedKey: requestKey,
          templates: Array.isArray(res.data) ? res.data : [],
          error: false,
        })
      })
      .catch(() => {
        if (!active) return
        setState({
          loadedKey: requestKey,
          templates: [],
          error: true,
        })
      })

    return () => {
      active = false
    }
  }, [scope, type, requestKey])

  const refresh = useCallback(() => setRefreshTick((t) => t + 1), [])

  return {
    templates: state.templates,
    loading: state.loadedKey !== requestKey,
    error: state.error,
    refresh,
  }
}
