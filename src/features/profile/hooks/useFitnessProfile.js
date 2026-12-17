import { useCallback, useEffect, useState } from 'react'
import {
  getBodyMetrics,
  getMyFitnessProfile,
} from '@/shared/api/apiConfig.js'

export function useFitnessProfile() {
  const [profileTick, setProfileTick] = useState(0)
  const [logsTick, setLogsTick] = useState(0)

  const [profileState, setProfileState] = useState({
    loadedTick: -1,
    data: null,
    notSet: false,
    error: false,
  })

  const [logsState, setLogsState] = useState({
    loadedTick: -1,
    data: [],
    error: false,
  })

  useEffect(() => {
    let active = true
    getMyFitnessProfile()
      .then((res) => {
        if (!active) return
        setProfileState({
          loadedTick: profileTick,
          data: res.data,
          notSet: false,
          error: false,
        })
      })
      .catch((err) => {
        if (!active) return
        if (err?.response?.status === 404) {
          setProfileState({
            loadedTick: profileTick,
            data: null,
            notSet: true,
            error: false,
          })
          return
        }
        setProfileState({
          loadedTick: profileTick,
          data: null,
          notSet: false,
          error: true,
        })
      })

    return () => {
      active = false
    }
  }, [profileTick])

  useEffect(() => {
    let active = true
    getBodyMetrics()
      .then((res) => {
        if (!active) return
        setLogsState({
          loadedTick: logsTick,
          data: Array.isArray(res.data) ? res.data : [],
          error: false,
        })
      })
      .catch(() => {
        if (!active) return
        setLogsState({
          loadedTick: logsTick,
          data: [],
          error: true,
        })
      })

    return () => {
      active = false
    }
  }, [logsTick])

  const updateProfileLocal = useCallback((savedProfile) => {
    setProfileState((prev) => ({
      ...prev,
      data: savedProfile,
      notSet: false,
      error: false,
    }))
  }, [])

  const retryProfile = useCallback(() => setProfileTick((t) => t + 1), [])
  const refreshLogs = useCallback(() => setLogsTick((t) => t + 1), [])

  return {
    profile: profileState.data,
    profileNotSet: profileState.notSet,
    profileError: profileState.error,
    profileLoading: profileState.loadedTick !== profileTick,
    logs: logsState.data,
    logsError: logsState.error,
    logsLoading: logsState.loadedTick !== logsTick,
    updateProfileLocal,
    retryProfile,
    refreshLogs,
  }
}
