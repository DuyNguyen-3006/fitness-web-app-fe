import { useCallback, useEffect, useState } from 'react'
import {
  getBrowserTimeZone,
  getTimeseriesRangeForPeriod,
} from '@/features/dashboard/dashboardUtils.js'
import {
  getActivityPersonalRecords,
  getActivityStatsStreak,
  getActivityStatsSummary,
  getActivityStatsTimeseries,
} from '@/shared/api/apiConfig.js'

export function useDashboardStats(period, granularity) {
  const [timezone] = useState(() => getBrowserTimeZone())
  const [summaryTick, setSummaryTick] = useState(0)
  const [timeseriesTick, setTimeseriesTick] = useState(0)
  const [streakTick, setStreakTick] = useState(0)
  const [recordsTick, setRecordsTick] = useState(0)

  const summaryKey = `${period}:${timezone}:${summaryTick}`
  const timeseriesKey = `${period}:${granularity}:${timezone}:${timeseriesTick}`
  const streakKey = `${timezone}:${streakTick}`
  const recordsKey = `${timezone}:${recordsTick}`

  const [summaryState, setSummaryState] = useState({
    loadedKey: null,
    data: null,
    error: false,
  })
  const [timeseriesState, setTimeseriesState] = useState({
    loadedKey: null,
    data: null,
    error: false,
  })
  const [streakState, setStreakState] = useState({
    loadedKey: null,
    data: null,
    error: false,
  })
  const [recordsState, setRecordsState] = useState({
    loadedKey: null,
    data: [],
    error: false,
  })

  useEffect(() => {
    let active = true
    getActivityStatsSummary({ period, timezone })
      .then((res) => {
        if (!active) return
        setSummaryState({ loadedKey: summaryKey, data: res.data, error: false })
      })
      .catch(() => {
        if (!active) return
        setSummaryState({ loadedKey: summaryKey, data: null, error: true })
      })
    return () => {
      active = false
    }
  }, [period, timezone, summaryKey])

  useEffect(() => {
    let active = true
    const { from, to } = getTimeseriesRangeForPeriod(period)
    getActivityStatsTimeseries({ granularity, from, to, timezone })
      .then((res) => {
        if (!active) return
        setTimeseriesState({
          loadedKey: timeseriesKey,
          data: res.data,
          error: false,
        })
      })
      .catch(() => {
        if (!active) return
        setTimeseriesState({
          loadedKey: timeseriesKey,
          data: null,
          error: true,
        })
      })
    return () => {
      active = false
    }
  }, [period, granularity, timezone, timeseriesKey])

  useEffect(() => {
    let active = true
    getActivityStatsStreak({ timezone })
      .then((res) => {
        if (!active) return
        setStreakState({ loadedKey: streakKey, data: res.data, error: false })
      })
      .catch(() => {
        if (!active) return
        setStreakState({ loadedKey: streakKey, data: null, error: true })
      })
    return () => {
      active = false
    }
  }, [timezone, streakKey])

  useEffect(() => {
    let active = true
    getActivityPersonalRecords({ timezone })
      .then((res) => {
        if (!active) return
        setRecordsState({
          loadedKey: recordsKey,
          data: Array.isArray(res.data) ? res.data : [],
          error: false,
        })
      })
      .catch(() => {
        if (!active) return
        setRecordsState({ loadedKey: recordsKey, data: [], error: true })
      })
    return () => {
      active = false
    }
  }, [timezone, recordsKey])

  const retrySummary = useCallback(() => setSummaryTick((t) => t + 1), [])
  const retryTimeseries = useCallback(() => setTimeseriesTick((t) => t + 1), [])
  const retryStreak = useCallback(() => setStreakTick((t) => t + 1), [])
  const retryRecords = useCallback(() => setRecordsTick((t) => t + 1), [])

  return {
    timezone,
    summary: summaryState.data,
    summaryError: summaryState.error,
    summaryLoading: summaryState.loadedKey !== summaryKey,
    timeseries: timeseriesState.data,
    timeseriesError: timeseriesState.error,
    timeseriesLoading: timeseriesState.loadedKey !== timeseriesKey,
    streak: streakState.data,
    streakError: streakState.error,
    streakLoading: streakState.loadedKey !== streakKey,
    personalRecords: recordsState.data,
    recordsError: recordsState.error,
    recordsLoading: recordsState.loadedKey !== recordsKey,
    retrySummary,
    retryTimeseries,
    retryStreak,
    retryRecords,
  }
}
