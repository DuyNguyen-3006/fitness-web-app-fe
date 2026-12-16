export const DEFAULT_PAGE_SIZE = 10
export const DEFAULT_SORT = 'startTime,desc'

export const SORT_OPTIONS = [
  { value: 'startTime,desc', label: 'Newest first' },
  { value: 'startTime,asc', label: 'Oldest first' },
  { value: 'duration,desc', label: 'Longest duration' },
  { value: 'caloriesBurned,desc', label: 'Highest calories' },
]

export function validateDateRange(from, to) {
  if (from && to && from > to) {
    return 'From date must be on or before To date.'
  }
  return null
}

export function buildActivityQueryParams({
  page = 0,
  size = DEFAULT_PAGE_SIZE,
  sort = DEFAULT_SORT,
  type = '',
  from = '',
  to = '',
  keyword = '',
} = {}) {
  const params = { page, size }
  if (sort) params.sort = sort
  if (type) params.type = type
  if (from) params.from = from
  if (to) params.to = to
  const trimmedKeyword = typeof keyword === 'string' ? keyword.trim() : ''
  if (trimmedKeyword) params.keyword = trimmedKeyword
  return params
}

export function buildExportQueryParams({
  sort = DEFAULT_SORT,
  type = '',
  from = '',
  to = '',
  keyword = '',
} = {}) {
  const params = {}
  if (sort) params.sort = sort
  if (type) params.type = type
  if (from) params.from = from
  if (to) params.to = to
  const trimmedKeyword = typeof keyword === 'string' ? keyword.trim() : ''
  if (trimmedKeyword) params.keyword = trimmedKeyword
  return params
}

export function hasActiveActivityFilters({
  sort = DEFAULT_SORT,
  type = '',
  from = '',
  to = '',
  keyword = '',
} = {}) {
  return Boolean(
    type ||
      from ||
      to ||
      (typeof keyword === 'string' && keyword.trim()) ||
      (sort && sort !== DEFAULT_SORT),
  )
}

export function toLocalDateTimeInput(value) {
  if (!value || typeof value !== 'string') return ''
  const match = value.match(/^(\d{4}-\d{2}-\d{2}T\d{2}:\d{2})/)
  return match ? match[1] : ''
}

export function fromLocalDateTimeInput(value) {
  if (!value || typeof value !== 'string') return null
  const trimmed = value.trim()
  if (!trimmed) return null
  return /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(trimmed)
    ? `${trimmed}:00`
    : trimmed
}
