import { useCallback, useEffect, useRef, useState } from 'react'
import {
  getNotifications,
  markAllNotificationsRead,
  markNotificationRead,
} from '@/shared/api/apiConfig.js'

const REFRESH_INTERVAL_MS = 60000

export function useNotifications() {
  const [unreadOnly, setUnreadOnly] = useState(false)
  const [refreshTick, setRefreshTick] = useState(0)
  const [markingAll, setMarkingAll] = useState(false)
  const latestRequestIdRef = useRef(0)

  const requestKey = `${unreadOnly}:${refreshTick}`
  const [state, setState] = useState({
    loadedKey: null,
    notifications: [],
    unreadCount: 0,
    error: false,
  })

  useEffect(() => {
    let active = true
    const reqId = ++latestRequestIdRef.current

    getNotifications(unreadOnly)
      .then((response) => {
        if (!active || reqId !== latestRequestIdRef.current) return
        const payload = response.data || {}
        setState({
          loadedKey: requestKey,
          notifications: Array.isArray(payload.notifications)
            ? payload.notifications
            : [],
          unreadCount: Number(payload.unreadCount) || 0,
          error: false,
        })
      })
      .catch((err) => {
        console.error(err)
        if (!active || reqId !== latestRequestIdRef.current) return
        setState((prev) => ({
          ...prev,
          loadedKey: requestKey,
          error: true,
        }))
      })

    return () => {
      active = false
    }
  }, [unreadOnly, requestKey])

  const silentRefresh = useCallback(() => {
    const reqId = ++latestRequestIdRef.current
    getNotifications(unreadOnly, { suppressGlobalErrorToast: true })
      .then((response) => {
        if (reqId !== latestRequestIdRef.current) return
        const payload = response.data || {}
        setState((prev) => ({
          ...prev,
          notifications: Array.isArray(payload.notifications)
            ? payload.notifications
            : [],
          unreadCount: Number(payload.unreadCount) || 0,
          error: false,
        }))
      })
      .catch((err) => {
        console.error(err)
      })
  }, [unreadOnly])

  useEffect(() => {
    const timer = window.setInterval(() => {
      if (document.visibilityState === 'visible') {
        silentRefresh()
      }
    }, REFRESH_INTERVAL_MS)
    return () => window.clearInterval(timer)
  }, [silentRefresh])

  const refresh = useCallback(() => {
    setRefreshTick((tick) => tick + 1)
  }, [])

  const markRead = useCallback(
    async (notification) => {
      if (!notification?.id || notification.read) return
      // Invalidate any in-flight GET so stale pre-PATCH polls cannot overwrite optimistic read state
      latestRequestIdRef.current += 1
      setState((prev) => ({
        ...prev,
        notifications: unreadOnly
          ? prev.notifications.filter((item) => item.id !== notification.id)
          : prev.notifications.map((item) =>
              item.id === notification.id ? { ...item, read: true } : item,
            ),
        unreadCount: Math.max(0, prev.unreadCount - 1),
      }))

      try {
        await markNotificationRead(notification.id)
      } catch (err) {
        console.error(err)
        silentRefresh()
      }
    },
    [unreadOnly, silentRefresh],
  )

  const markAllRead = useCallback(async () => {
    if (state.unreadCount === 0 || markingAll) return
    setMarkingAll(true)
    latestRequestIdRef.current += 1
    try {
      await markAllNotificationsRead()
      setState((prev) => ({
        ...prev,
        unreadCount: 0,
        notifications: unreadOnly
          ? []
          : prev.notifications.map((item) => ({ ...item, read: true })),
      }))
    } catch (err) {
      console.error(err)
      silentRefresh()
    } finally {
      setMarkingAll(false)
    }
  }, [state.unreadCount, markingAll, unreadOnly, silentRefresh])

  return {
    notifications: state.notifications,
    unreadCount: state.unreadCount,
    loading: state.loadedKey !== requestKey,
    error: state.error,
    unreadOnly,
    setUnreadOnly,
    refresh,
    silentRefresh,
    markRead,
    markAllRead,
    markingAll,
  }
}
