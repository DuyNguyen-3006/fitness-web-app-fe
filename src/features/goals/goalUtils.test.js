import assert from 'node:assert/strict'
import { test } from 'node:test'

import {
  buildGoalPayload,
  clampProgressPercent,
  formatBadgeCategory,
  formatGoalMetric,
  formatGoalPeriod,
  validateGoalForm,
} from './goalUtils.js'

test('validateGoalForm checks required period, metric, and integer bounds', () => {
  const valid = {
    period: 'WEEKLY',
    metric: 'SESSIONS',
    targetValue: '4',
    activityType: '',
    active: true,
  }
  assert.equal(validateGoalForm(valid), null)
  assert.deepEqual(buildGoalPayload(valid), {
    period: 'WEEKLY',
    metric: 'SESSIONS',
    targetValue: 4,
    activityType: null,
    active: true,
  })
  assert.deepEqual(
    buildGoalPayload({ ...valid, activityType: 'RUNNING', active: false }),
    {
      period: 'WEEKLY',
      metric: 'SESSIONS',
      targetValue: 4,
      activityType: 'RUNNING',
      active: false,
    },
  )

  assert.equal(validateGoalForm({ ...valid, targetValue: '1' }), null)
  assert.equal(validateGoalForm({ ...valid, targetValue: '1000000' }), null)
  assert.ok(validateGoalForm({ ...valid, targetValue: '' }))
  assert.ok(validateGoalForm({ ...valid, targetValue: '-1' }))
  assert.ok(validateGoalForm({ ...valid, targetValue: '0' }))
  assert.ok(validateGoalForm({ ...valid, targetValue: '2.5' }))
  assert.ok(validateGoalForm({ ...valid, targetValue: '1000001' }))
  assert.ok(validateGoalForm({ ...valid, period: '' }))
  assert.ok(validateGoalForm({ ...valid, metric: '' }))
})

test('goal and badge formatters plus progress clamping handle edge cases cleanly', () => {
  assert.equal(formatGoalPeriod('WEEKLY'), 'Weekly')
  assert.equal(formatGoalPeriod('MONTHLY'), 'Monthly')
  assert.deepEqual(formatGoalMetric('DURATION_MINUTES'), {
    label: 'Duration',
    unit: 'min',
  })
  assert.equal(formatBadgeCategory('STREAK_MILESTONE'), 'Streak Milestone')
  assert.equal(formatBadgeCategory(null), 'Milestone')

  assert.equal(clampProgressPercent(-5), 0)
  assert.equal(clampProgressPercent(66.6), 67)
  assert.equal(clampProgressPercent(145), 100)
  assert.equal(clampProgressPercent('bad'), 0)
})
