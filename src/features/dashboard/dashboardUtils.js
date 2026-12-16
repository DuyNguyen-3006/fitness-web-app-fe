export const PERIOD_OPTIONS = [
  { value: '7d', label: '7D', defaultGranularity: 'daily' },
  { value: '30d', label: '30D', defaultGranularity: 'daily' },
  { value: '90d', label: '90D', defaultGranularity: 'weekly' },
  { value: 'all', label: 'All', defaultGranularity: 'weekly' },
]

export const GRANULARITY_OPTIONS = [
  { value: 'daily', label: 'Daily' },
  { value: 'weekly', label: 'Weekly' },
]

export const METRIC_OPTIONS = [
  { value: 'totalCaloriesBurned', label: 'Calories', unit: 'KCAL' },
  { value: 'totalDurationMinutes', label: 'Duration', unit: 'MIN' },
  { value: 'count', label: 'Sessions', unit: 'SESSIONS' },
]

const HEATMAP_LEVEL_COLORS = [
  '#1B1E24',
  'rgba(224, 36, 56, 0.24)',
  'rgba(224, 36, 56, 0.46)',
  'rgba(224, 36, 56, 0.72)',
  '#E02438',
]

export function getBrowserTimeZone() {
  try {
    return Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC'
  } catch {
    return 'UTC'
  }
}

export function formatIsoLocalDate(date) {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

export function getTimeseriesRangeForPeriod(period, now = new Date()) {
  const toDate = new Date(now.getFullYear(), now.getMonth(), now.getDate())
  const daysBack =
    period === '7d'
      ? 6
      : period === '30d'
        ? 29
        : period === '90d'
          ? 89
          : 179
  const fromDate = new Date(toDate)
  fromDate.setDate(toDate.getDate() - daysBack)

  return {
    from: formatIsoLocalDate(fromDate),
    to: formatIsoLocalDate(toDate),
  }
}

export function getDefaultGranularityForPeriod(period) {
  return period === '90d' || period === 'all' ? 'weekly' : 'daily'
}

export function getHeatmapLevelColor(intensityLevel) {
  const clamped = Math.max(0, Math.min(4, Math.round(Number(intensityLevel) || 0)))
  return HEATMAP_LEVEL_COLORS[clamped]
}

export function buildHeatmapColumns(heatmap = []) {
  if (!Array.isArray(heatmap) || heatmap.length === 0) {
    return []
  }

  const firstDate = parseLocalDate(heatmap[0]?.date)
  // Align rows to Monday (0) .. Sunday (6)
  const leadingPad = firstDate ? (firstDate.getDay() + 6) % 7 : 0
  const padded = [...Array.from({ length: leadingPad }, () => null), ...heatmap]

  const columns = []
  for (let i = 0; i < padded.length; i += 7) {
    const col = padded.slice(i, i + 7)
    while (col.length < 7) {
      col.push(null)
    }
    columns.push(col)
  }
  return columns
}

export function parseLocalDate(isoDate) {
  if (!isoDate || typeof isoDate !== 'string') return null
  const match = isoDate.match(/^(\d{4})-(\d{2})-(\d{2})/)
  if (!match) return null
  return new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3]))
}

export function formatShortDateLabel(isoDate) {
  const date = parseLocalDate(isoDate)
  if (!date) return ''
  return date.toLocaleDateString(undefined, { month: 'short', day: 'numeric' })
}

export function formatBucketTick(point, granularity) {
  if (!point) return ''
  if (granularity === 'weekly' && point.label) {
    return point.label.replace(/^\d{4}-/, '')
  }
  return formatShortDateLabel(point.bucketStart) || point.label || ''
}

export function sortTypeBreakdowns(byType) {
  if (!byType || typeof byType !== 'object') return []
  const entries = Object.entries(byType)
    .map(([type, stats]) => ({
      type,
      count: Number(stats?.count) || 0,
      totalDurationMinutes: Number(stats?.totalDurationMinutes) || 0,
      totalCaloriesBurned: Number(stats?.totalCaloriesBurned) || 0,
    }))
    .filter((item) => item.count > 0)
    .sort(
      (a, b) =>
        b.count - a.count || b.totalDurationMinutes - a.totalDurationMinutes,
    )

  const totalCount = entries.reduce((sum, item) => sum + item.count, 0)
  return entries.map((item) => ({
    ...item,
    sharePct: totalCount > 0 ? Math.round((item.count / totalCount) * 100) : 0,
  }))
}
