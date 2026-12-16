import assert from 'node:assert/strict'
import { test } from 'node:test'

import {
  buildHeatmapColumns,
  formatBucketTick,
  formatIsoLocalDate,
  getDefaultGranularityForPeriod,
  getHeatmapLevelColor,
  getTimeseriesRangeForPeriod,
  sortTypeBreakdowns,
} from './dashboardUtils.js'

test('getTimeseriesRangeForPeriod computes inclusive date windows', () => {
  const fixedNow = new Date(2026, 11, 16) // 2026-12-16 local
  assert.deepEqual(getTimeseriesRangeForPeriod('7d', fixedNow), {
    from: '2026-12-10',
    to: '2026-12-16',
  })
  assert.deepEqual(getTimeseriesRangeForPeriod('30d', fixedNow), {
    from: '2026-11-17',
    to: '2026-12-16',
  })
  assert.deepEqual(getTimeseriesRangeForPeriod('90d', fixedNow), {
    from: '2026-09-18',
    to: '2026-12-16',
  })
  assert.deepEqual(getTimeseriesRangeForPeriod('all', fixedNow), {
    from: '2026-06-20',
    to: '2026-12-16',
  })
  assert.equal(getDefaultGranularityForPeriod('7d'), 'daily')
  assert.equal(getDefaultGranularityForPeriod('30d'), 'daily')
  assert.equal(getDefaultGranularityForPeriod('90d'), 'weekly')
  assert.equal(getDefaultGranularityForPeriod('all'), 'weekly')
})

test('buildHeatmapColumns aligns days to Monday..Sunday rows and pads trailing slots', () => {
  // 2026-12-16 is a Wednesday -> Monday=0, Tuesday=1, Wednesday=2 (2 leading nulls)
  const sample = [
    { date: '2026-12-16', count: 1, intensityLevel: 2 },
    { date: '2026-12-17', count: 0, intensityLevel: 0 },
    { date: '2026-12-18', count: 2, intensityLevel: 4 },
  ]
  const columns = buildHeatmapColumns(sample)
  assert.equal(columns.length, 1)
  assert.equal(columns[0].length, 7)
  assert.equal(columns[0][0], null)
  assert.equal(columns[0][1], null)
  assert.equal(columns[0][2].date, '2026-12-16')
  assert.equal(columns[0][4].date, '2026-12-18')
  assert.equal(columns[0][6], null)
  assert.deepEqual(buildHeatmapColumns([]), [])
})

test('getHeatmapLevelColor clamps intensity levels between 0 and 4', () => {
  assert.equal(getHeatmapLevelColor(-1), '#1B1E24')
  assert.equal(getHeatmapLevelColor(0), '#1B1E24')
  assert.equal(getHeatmapLevelColor(4), '#E02438')
  assert.equal(getHeatmapLevelColor(99), '#E02438')
})

test('sortTypeBreakdowns sorts descending by count then duration and calculates shares', () => {
  const sorted = sortTypeBreakdowns({
    YOGA: { count: 2, totalDurationMinutes: 90, totalCaloriesBurned: 300 },
    RUNNING: { count: 6, totalDurationMinutes: 240, totalCaloriesBurned: 2400 },
    CYCLING: { count: 2, totalDurationMinutes: 120, totalCaloriesBurned: 900 },
    OTHER: { count: 0, totalDurationMinutes: 0, totalCaloriesBurned: 0 },
  })
  assert.deepEqual(
    sorted.map((item) => item.type),
    ['RUNNING', 'CYCLING', 'YOGA'],
  )
  assert.equal(sorted[0].sharePct, 60)
  assert.equal(sorted[1].sharePct, 20)
  assert.deepEqual(sortTypeBreakdowns(null), [])
})

test('formatBucketTick and formatIsoLocalDate format labels cleanly', () => {
  assert.equal(formatIsoLocalDate(new Date(2026, 0, 5)), '2026-01-05')
  assert.equal(
    formatBucketTick({ label: '2026-W50', bucketStart: '2026-12-07' }, 'weekly'),
    'W50',
  )
  assert.ok(
    formatBucketTick({ label: '2026-12-16', bucketStart: '2026-12-16' }, 'daily')
      .length > 0,
  )
})
