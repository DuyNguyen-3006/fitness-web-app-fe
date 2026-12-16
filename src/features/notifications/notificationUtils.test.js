import assert from 'node:assert/strict'
import { test } from 'node:test'

import {
  formatNotificationType,
  formatRelativeTime,
  getNotificationTargetPath,
} from './notificationUtils.js'

test('formatNotificationType maps known enum values and falls back cleanly', () => {
  assert.equal(formatNotificationType('AI_RECOMMENDATION_READY').label, 'AI Coach')
  assert.equal(formatNotificationType('GOAL_ACHIEVED').label, 'Goal Achieved')
  assert.equal(formatNotificationType('BADGE_UNLOCKED').label, 'Badge Unlocked')
  assert.equal(formatNotificationType('STREAK_AT_RISK').label, 'Streak Alert')
  assert.equal(formatNotificationType('CUSTOM_EVENT').label, 'Custom Event')
  assert.equal(formatNotificationType(null).label, 'Update')
})

test('formatRelativeTime formats seconds, minutes, hours, days, and invalid dates safely', () => {
  const now = new Date('2026-12-15T12:00:00Z').getTime()
  assert.equal(formatRelativeTime('2026-12-15T11:59:30Z', now), 'Just now')
  assert.equal(formatRelativeTime('2026-12-15T11:45:00Z', now), '15m ago')
  assert.equal(formatRelativeTime('2026-12-15T09:00:00Z', now), '3h ago')
  assert.equal(formatRelativeTime('2026-12-12T12:00:00Z', now), '3d ago')
  assert.equal(formatRelativeTime('2026-12-15T12:05:00Z', now), 'Just now')
  assert.ok(formatRelativeTime('2026-12-01T12:00:00Z', now).length > 0)
  assert.equal(formatRelativeTime('not-a-date', now), '')
  assert.equal(formatRelativeTime(null, now), '')
})

test('getNotificationTargetPath resolves activity route from metadata or AI referenceId', () => {
  assert.equal(
    getNotificationTargetPath({
      type: 'AI_RECOMMENDATION_READY',
      referenceId: 'act-123',
      metadata: { activityId: 'act-123' },
    }),
    '/activities/act-123',
  )
  assert.equal(
    getNotificationTargetPath({
      type: 'AI_RECOMMENDATION_READY',
      referenceId: 'act/with space',
    }),
    '/activities/act%2Fwith%20space',
  )
  assert.equal(
    getNotificationTargetPath({
      type: 'BADGE_UNLOCKED',
      referenceId: 'FIRST_WORKOUT',
      metadata: { activityId: 'act-77' },
    }),
    '/activities/act-77',
  )
  assert.equal(
    getNotificationTargetPath({
      type: 'GOAL_ACHIEVED',
      referenceId: 'goal-1:2026-12-14',
      metadata: { activityId: '   ' },
    }),
    null,
  )
  assert.equal(getNotificationTargetPath(null), null)
})
