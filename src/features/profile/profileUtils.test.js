import assert from 'node:assert/strict'
import { test } from 'node:test'

import {
  buildBodyMetricPayload,
  buildFitnessProfilePayload,
  computeWeightChartDomain,
  formatBmiCategory,
  formatPrimaryGoal,
  getBmiCategoryColor,
  getUtcTodayIso,
  sortLogsChronologically,
  validateBodyMetricForm,
  validateFitnessProfileForm,
} from './profileUtils.js'

test('validateFitnessProfileForm enforces BE bounds and builds clean numeric payload', () => {
  const validForm = {
    heightCm: '175',
    weightKg: '72.5',
    targetWeightKg: '68',
    dateOfBirth: '1998-05-12',
    gender: 'MALE',
    fitnessLevel: 'MODERATE',
    primaryGoal: 'LOSE_WEIGHT',
    weeklyAvailabilityDays: '4',
  }

  assert.equal(validateFitnessProfileForm(validForm, '2026-12-17'), null)
  assert.deepEqual(buildFitnessProfilePayload(validForm), {
    heightCm: 175,
    weightKg: 72.5,
    targetWeightKg: 68,
    dateOfBirth: '1998-05-12',
    gender: 'MALE',
    fitnessLevel: 'MODERATE',
    primaryGoal: 'LOSE_WEIGHT',
    weeklyAvailabilityDays: 4,
  })

  assert.equal(
    validateFitnessProfileForm({ ...validForm, targetWeightKg: '' }, '2026-12-17'),
    null,
  )
  assert.ok(validateFitnessProfileForm({ ...validForm, heightCm: '40' }, '2026-12-17'))
  assert.ok(validateFitnessProfileForm({ ...validForm, heightCm: '301' }, '2026-12-17'))
  assert.ok(validateFitnessProfileForm({ ...validForm, weightKg: '' }, '2026-12-17'))
  assert.ok(validateFitnessProfileForm({ ...validForm, weightKg: '501' }, '2026-12-17'))
  assert.ok(validateFitnessProfileForm({ ...validForm, targetWeightKg: '15' }, '2026-12-17'))
  assert.ok(validateFitnessProfileForm({ ...validForm, targetWeightKg: '600' }, '2026-12-17'))
  assert.ok(validateFitnessProfileForm({ ...validForm, dateOfBirth: '2026-12-17' }, '2026-12-17'))
  assert.ok(validateFitnessProfileForm({ ...validForm, dateOfBirth: 'bad-date' }, '2026-12-17'))
  assert.ok(validateFitnessProfileForm({ ...validForm, gender: '' }, '2026-12-17'))
  assert.ok(validateFitnessProfileForm({ ...validForm, weeklyAvailabilityDays: '0' }, '2026-12-17'))
  assert.ok(validateFitnessProfileForm({ ...validForm, weeklyAvailabilityDays: '3.5' }, '2026-12-17'))
  assert.ok(validateFitnessProfileForm({ ...validForm, weeklyAvailabilityDays: '8' }, '2026-12-17'))
})

test('validateBodyMetricForm checks weight, recordedDate UTC bound, and optional measurement bounds', () => {
  const base = {
    weightKg: '71.2',
    bodyFatPercentage: '18.5',
    muscleMassKg: '34.0',
    waistCm: '78',
    chestCm: '',
    hipCm: '',
    note: '  Morning check-in  ',
    recordedDate: '2026-12-17',
  }

  assert.equal(validateBodyMetricForm(base, '2026-12-17'), null)
  assert.deepEqual(buildBodyMetricPayload(base), {
    weightKg: 71.2,
    bodyFatPercentage: 18.5,
    muscleMassKg: 34,
    waistCm: 78,
    chestCm: null,
    hipCm: null,
    note: 'Morning check-in',
    recordedDate: '2026-12-17',
  })

  assert.ok(validateBodyMetricForm({ ...base, weightKg: '' }, '2026-12-17'))
  assert.ok(validateBodyMetricForm({ ...base, weightKg: 'abc' }, '2026-12-17'))
  assert.ok(validateBodyMetricForm({ ...base, weightKg: '501' }, '2026-12-17'))
  assert.ok(validateBodyMetricForm({ ...base, bodyFatPercentage: '0.5' }, '2026-12-17'))
  assert.ok(validateBodyMetricForm({ ...base, bodyFatPercentage: '80' }, '2026-12-17'))
  assert.ok(validateBodyMetricForm({ ...base, muscleMassKg: '2' }, '2026-12-17'))
  assert.ok(validateBodyMetricForm({ ...base, muscleMassKg: '260' }, '2026-12-17'))
  assert.ok(validateBodyMetricForm({ ...base, waistCm: '20' }, '2026-12-17'))
  assert.ok(validateBodyMetricForm({ ...base, chestCm: '320' }, '2026-12-17'))
  assert.ok(validateBodyMetricForm({ ...base, hipCm: '10' }, '2026-12-17'))
  assert.ok(validateBodyMetricForm({ ...base, recordedDate: '2026-12-18' }, '2026-12-17'))
  assert.ok(validateBodyMetricForm({ ...base, recordedDate: '12/17/2026' }, '2026-12-17'))
  assert.ok(validateBodyMetricForm({ ...base, note: 'a'.repeat(501) }, '2026-12-17'))
  assert.equal(getUtcTodayIso(new Date('2026-12-17T01:30:00Z')), '2026-12-17')
})

test('sortLogsChronologically and computeWeightChartDomain prepare weight chart bounds', () => {
  const logs = [
    { id: '2b', weightKg: 71.0, recordedDate: '2026-12-15', createdAt: '2026-12-15T18:00:00' },
    { id: '2a', weightKg: 71.4, recordedDate: '2026-12-15', createdAt: '2026-12-15T07:00:00' },
    { id: '1', weightKg: 73.0, recordedDate: '2026-12-01', createdAt: '2026-12-01T08:00:00' },
    { id: 'bad', weightKg: null, recordedDate: '2026-12-16' },
    null,
  ]
  const sorted = sortLogsChronologically(logs)
  assert.deepEqual(
    sorted.map((item) => item.id),
    ['1', '2a', '2b'],
  )

  const domain = computeWeightChartDomain(sorted, 68)
  assert.ok(domain.min < 68)
  assert.ok(domain.max > 73)

  const singleDomain = computeWeightChartDomain([{ weightKg: 1 }], null)
  assert.equal(singleDomain.min, 0)
  assert.equal(singleDomain.max, 3)

  assert.deepEqual(computeWeightChartDomain([], null), { min: 50, max: 90 })
})

test('formatPrimaryGoal, formatBmiCategory, and getBmiCategoryColor map enums cleanly', () => {
  assert.equal(formatPrimaryGoal('GAIN_MUSCLE'), 'Gain Muscle')
  assert.equal(formatPrimaryGoal(null), 'Not set')
  assert.equal(formatBmiCategory('UNDERWEIGHT'), 'Underweight')
  assert.equal(formatBmiCategory('NORMAL'), 'Normal')
  assert.equal(formatBmiCategory('OVERWEIGHT'), 'Overweight')
  assert.equal(formatBmiCategory('OBESE'), 'Obese')
  assert.equal(formatBmiCategory(null), 'Index')

  assert.equal(getBmiCategoryColor('NORMAL'), 'success.main')
  assert.equal(getBmiCategoryColor('HEALTHY'), 'success.main')
  assert.equal(getBmiCategoryColor('UNDERWEIGHT'), 'warning.main')
  assert.equal(getBmiCategoryColor('OVERWEIGHT'), 'warning.main')
  assert.equal(getBmiCategoryColor('OBESE'), 'error.main')
  assert.equal(getBmiCategoryColor(null), 'text.secondary')
})
