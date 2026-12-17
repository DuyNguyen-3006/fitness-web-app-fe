import { useCallback, useEffect, useState } from 'react'
import { getBrowserTimeZone } from '@/features/dashboard/dashboardUtils.js'
import {
  getAchievements,
  getGoals,
  getGoalsCurrentProgress,
} from '@/shared/api/apiConfig.js'

export function useGoalsAndAchievements() {
  const [timezone] = useState(() => getBrowserTimeZone())
  const [goalsTick, setGoalsTick] = useState(0)
  const [achievementsTick, setAchievementsTick] = useState(0)

  const [goalsState, setGoalsState] = useState({
    loadedTick: -1,
    goals: [],
    progress: [],
    error: false,
  })

  const [achievementsState, setAchievementsState] = useState({
    loadedTick: -1,
    data: null,
    error: false,
  })

  useEffect(() => {
    let active = true
    Promise.all([
      getGoals(false),
      getGoalsCurrentProgress({ timezone }),
    ])
      .then(([goalsRes, progressRes]) => {
        if (!active) return
        setGoalsState({
          loadedTick: goalsTick,
          goals: Array.isArray(goalsRes.data) ? goalsRes.data : [],
          progress: Array.isArray(progressRes.data) ? progressRes.data : [],
          error: false,
        })
      })
      .catch(() => {
        if (!active) return
        setGoalsState({
          loadedTick: goalsTick,
          goals: [],
          progress: [],
          error: true,
        })
      })

    return () => {
      active = false
    }
  }, [goalsTick, timezone])

  useEffect(() => {
    let active = true
    getAchievements({ timezone })
      .then((res) => {
        if (!active) return
        setAchievementsState({
          loadedTick: achievementsTick,
          data: res.data || null,
          error: false,
        })
      })
      .catch(() => {
        if (!active) return
        setAchievementsState({
          loadedTick: achievementsTick,
          data: null,
          error: true,
        })
      })

    return () => {
      active = false
    }
  }, [achievementsTick, timezone])

  const refreshGoals = useCallback(() => setGoalsTick((t) => t + 1), [])
  const refreshAchievements = useCallback(
    () => setAchievementsTick((t) => t + 1),
    [],
  )

  return {
    timezone,
    goals: goalsState.goals,
    progress: goalsState.progress,
    goalsError: goalsState.error,
    goalsLoading: goalsState.loadedTick !== goalsTick,
    achievements: achievementsState.data,
    achievementsError: achievementsState.error,
    achievementsLoading: achievementsState.loadedTick !== achievementsTick,
    refreshGoals,
    refreshAchievements,
  }
}
