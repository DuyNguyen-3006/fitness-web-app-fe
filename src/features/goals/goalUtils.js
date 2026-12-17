export const GOAL_PERIOD_OPTIONS = [
  { value: 'WEEKLY', label: 'Weekly' },
  { value: 'MONTHLY', label: 'Monthly' },
]

export const GOAL_METRIC_OPTIONS = [
  { value: 'SESSIONS', label: 'Sessions', unit: 'sessions' },
  { value: 'DURATION_MINUTES', label: 'Duration', unit: 'min' },
  { value: 'CALORIES_BURNED', label: 'Calories Burned', unit: 'kcal' },
]

const PERIOD_LABELS = {
  WEEKLY: 'Weekly',
  MONTHLY: 'Monthly',
}

const METRIC_META = {
  SESSIONS: { label: 'Sessions', unit: 'sessions' },
  DURATION_MINUTES: { label: 'Duration', unit: 'min' },
  CALORIES_BURNED: { label: 'Calories', unit: 'kcal' },
}

export function formatGoalPeriod(period) {
  return PERIOD_LABELS[period] || String(period || 'Goal')
}

export function formatGoalMetric(metric) {
  return METRIC_META[metric] || { label: String(metric || 'Metric'), unit: '' }
}

export function formatBadgeCategory(category) {
  if (!category) return 'Milestone'
  return String(category)
    .toLowerCase()
    .split('_')
    .filter(Boolean)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(' ')
}

export function validateGoalForm(form) {
  if (!form.period) return 'Goal period is required.'
  if (!form.metric) return 'Goal metric is required.'
  const raw = String(form.targetValue ?? '').trim()
  if (!raw) return 'Target value is required.'
  const parsed = Number(raw)
  if (!Number.isInteger(parsed) || parsed < 1 || parsed > 1000000) {
    return 'Target value must be a whole number between 1 and 1,000,000.'
  }
  return null
}

export function buildGoalPayload(form) {
  return {
    period: form.period,
    metric: form.metric,
    targetValue: Math.round(Number(form.targetValue)),
    activityType: form.activityType || null,
    active: form.active !== false,
  }
}

export function clampProgressPercent(value) {
  const num = Number(value)
  if (!Number.isFinite(num)) return 0
  return Math.max(0, Math.min(100, Math.round(num)))
}
