const NOTIFICATION_TYPE_META = {
  AI_RECOMMENDATION_READY: { label: 'AI Coach', color: 'primary.light' },
  GOAL_ACHIEVED: { label: 'Goal Achieved', color: 'success.main' },
  BADGE_UNLOCKED: { label: 'Badge Unlocked', color: 'warning.main' },
  STREAK_AT_RISK: { label: 'Streak Alert', color: 'error.main' },
}

export function formatNotificationType(type) {
  if (!type) return { label: 'Update', color: 'text.secondary' }
  if (NOTIFICATION_TYPE_META[type]) {
    return NOTIFICATION_TYPE_META[type]
  }
  const label = String(type)
    .toLowerCase()
    .split('_')
    .filter(Boolean)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(' ')
  return { label: label || 'Update', color: 'text.secondary' }
}

export function formatRelativeTime(isoValue, now = Date.now()) {
  if (!isoValue) return ''
  const timestamp = new Date(isoValue).getTime()
  if (Number.isNaN(timestamp)) return ''

  const diffSeconds = Math.max(0, Math.floor((now - timestamp) / 1000))
  if (diffSeconds < 60) return 'Just now'

  const diffMinutes = Math.floor(diffSeconds / 60)
  if (diffMinutes < 60) return `${diffMinutes}m ago`

  const diffHours = Math.floor(diffMinutes / 60)
  if (diffHours < 24) return `${diffHours}h ago`

  const diffDays = Math.floor(diffHours / 24)
  if (diffDays < 7) return `${diffDays}d ago`

  return new Date(timestamp).toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
  })
}

export function getNotificationTargetPath(notification) {
  if (!notification || typeof notification !== 'object') return null
  const activityId =
    notification.metadata?.activityId ||
    (notification.type === 'AI_RECOMMENDATION_READY'
      ? notification.referenceId
      : null)

  if (typeof activityId === 'string' && activityId.trim()) {
    return `/activities/${encodeURIComponent(activityId.trim())}`
  }
  return null
}
