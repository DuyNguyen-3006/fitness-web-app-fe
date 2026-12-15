import { useEffect, useState } from 'react'
import { getActivities } from '@/shared/api/apiConfig.js'

export function useActivities(refreshKey = 0) {
  const [state, setState] = useState({
    loadedKey: null,
    activities: [],
    error: false,
  })

  useEffect(() => {
    let active = true

    getActivities()
      .then((response) => {
        if (!active) return
        setState({
          loadedKey: refreshKey,
          activities: Array.isArray(response.data) ? response.data : [],
          error: false,
        })
      })
      .catch((err) => {
        console.error(err)
        if (!active) return
        setState({
          loadedKey: refreshKey,
          activities: [],
          error: true,
        })
      })

    return () => {
      active = false
    }
  }, [refreshKey])

  return {
    activities: state.activities,
    loading: state.loadedKey !== refreshKey,
    error: state.error,
  }
}
