import assert from 'node:assert/strict'
import { test } from 'node:test'

import {
  DEFAULT_PAGE_SIZE,
  DEFAULT_SORT,
  buildActivityQueryParams,
  buildExportQueryParams,
  fromLocalDateTimeInput,
  hasActiveActivityFilters,
  toLocalDateTimeInput,
  validateDateRange,
} from './activityFilterUtils.js'

test('buildActivityQueryParams omits blank filters and trims keyword', () => {
  assert.deepEqual(buildActivityQueryParams(), {
    page: 0,
    size: DEFAULT_PAGE_SIZE,
    sort: DEFAULT_SORT,
  })

  assert.deepEqual(
    buildActivityQueryParams({
      page: 2,
      size: 10,
      sort: 'caloriesBurned,desc',
      type: 'RUNNING',
      from: '2026-12-01',
      to: '2026-12-16',
      keyword: '  tempo run  ',
    }),
    {
      page: 2,
      size: 10,
      sort: 'caloriesBurned,desc',
      type: 'RUNNING',
      from: '2026-12-01',
      to: '2026-12-16',
      keyword: 'tempo run',
    },
  )
})

test('buildExportQueryParams excludes pagination and keeps active filters', () => {
  assert.deepEqual(
    buildExportQueryParams({
      page: 3,
      size: 10,
      sort: 'duration,desc',
      type: 'HIIT',
      from: '2026-12-01',
      to: '',
      keyword: '  ',
    }),
    {
      sort: 'duration,desc',
      type: 'HIIT',
      from: '2026-12-01',
    },
  )
})

test('validateDateRange catches inverted dates and allows open ranges', () => {
  assert.equal(validateDateRange('', ''), null)
  assert.equal(validateDateRange('2026-12-01', ''), null)
  assert.equal(validateDateRange('2026-12-01', '2026-12-01'), null)
  assert.equal(validateDateRange('2026-12-01', '2026-12-16'), null)
  assert.ok(validateDateRange('2026-12-17', '2026-12-16'))
})

test('hasActiveActivityFilters detects non-default filter or sort states', () => {
  assert.equal(hasActiveActivityFilters(), false)
  assert.equal(hasActiveActivityFilters({ keyword: '   ' }), false)
  assert.equal(hasActiveActivityFilters({ type: 'YOGA' }), true)
  assert.equal(hasActiveActivityFilters({ sort: 'duration,desc' }), true)
  assert.equal(hasActiveActivityFilters({ from: '2026-12-01' }), true)
})

test('datetime-local helpers round-trip LocalDateTime strings without timezone shift', () => {
  assert.equal(toLocalDateTimeInput('2026-12-16T08:30:45'), '2026-12-16T08:30')
  assert.equal(toLocalDateTimeInput('2026-12-16T08:30:00.123'), '2026-12-16T08:30')
  assert.equal(toLocalDateTimeInput(''), '')
  assert.equal(toLocalDateTimeInput(null), '')

  assert.equal(fromLocalDateTimeInput('2026-12-16T08:30'), '2026-12-16T08:30:00')
  assert.equal(fromLocalDateTimeInput('2026-12-16T08:30:15'), '2026-12-16T08:30:15')
  assert.equal(fromLocalDateTimeInput('  '), null)
})
