import assert from 'node:assert/strict'
import { test } from 'node:test'

import {
  buildQuickLogPayload,
  buildTemplatePayload,
  validateQuickLogForm,
  validateTemplateForm,
} from './templateUtils.js'

test('validateTemplateForm enforces BE bounds and builds clean payload', () => {
  const valid = {
    name: '  Evening Tempo Run  ',
    description: '  Threshold pace  ',
    type: 'RUNNING',
    defaultDuration: '40',
    estimatedCalories: '450',
  }
  assert.equal(validateTemplateForm(valid), null)
  assert.deepEqual(buildTemplatePayload(valid, { distanceKm: 7 }), {
    name: 'Evening Tempo Run',
    description: 'Threshold pace',
    type: 'RUNNING',
    defaultDuration: 40,
    estimatedCalories: 450,
    defaultMetrics: { distanceKm: 7 },
  })
  assert.equal(buildTemplatePayload({ ...valid, description: '  ' }).description, null)

  assert.equal(validateTemplateForm({ ...valid, estimatedCalories: '0', defaultDuration: '1440' }), null)
  assert.equal(validateTemplateForm({ ...valid, estimatedCalories: '20000' }), null)
  assert.ok(validateTemplateForm({ ...valid, name: '   ' }))
  assert.ok(validateTemplateForm({ ...valid, type: '' }))
  assert.ok(validateTemplateForm({ ...valid, defaultDuration: '30.5' }))
  assert.ok(validateTemplateForm({ ...valid, name: 'a'.repeat(121) }))
  assert.ok(validateTemplateForm({ ...valid, description: 'd'.repeat(501) }))
  assert.ok(validateTemplateForm({ ...valid, defaultDuration: '0' }))
  assert.ok(validateTemplateForm({ ...valid, defaultDuration: '1441' }))
  assert.ok(validateTemplateForm({ ...valid, estimatedCalories: '' }))
  assert.ok(validateTemplateForm({ ...valid, estimatedCalories: '20001' }))
})

test('validateQuickLogForm and buildQuickLogPayload handle optional overrides', () => {
  assert.equal(validateQuickLogForm({ duration: '', caloriesBurned: '' }), null)
  assert.equal(buildQuickLogPayload({ duration: '', caloriesBurned: '' }), null)

  assert.equal(validateQuickLogForm({ duration: '35', caloriesBurned: '300' }), null)
  assert.deepEqual(buildQuickLogPayload({ duration: '35', caloriesBurned: '300' }), {
    duration: 35,
    caloriesBurned: 300,
  })

  assert.ok(validateQuickLogForm({ duration: '0', caloriesBurned: '' }))
  assert.ok(validateQuickLogForm({ duration: '30', caloriesBurned: '-5' }))
})
