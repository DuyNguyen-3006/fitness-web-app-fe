import { useEffect, useMemo, useRef, useState } from 'react'
import { Box, Chip, Grid, Pagination, Stack, Typography } from '@mui/material'

import {
  DEFAULT_PAGE_SIZE,
  DEFAULT_SORT,
  buildActivityQueryParams,
  buildExportQueryParams,
  hasActiveActivityFilters,
  validateDateRange,
} from '@/features/activities/activityFilterUtils.js'
import ActivityFilters from '@/features/activities/components/ActivityFilters.jsx'
import ActivityForm from '@/features/activities/components/ActivityForm.jsx'
import ActivityList from '@/features/activities/components/ActivityList.jsx'
import DeleteActivityDialog from '@/features/activities/components/DeleteActivityDialog.jsx'
import EditActivityDialog from '@/features/activities/components/EditActivityDialog.jsx'
import { useActivities } from '@/features/activities/hooks/useActivities.js'
import { exportActivitiesCsv } from '@/shared/api/apiConfig.js'
import MetricTile from '@/shared/ui/MetricTile.jsx'
import PageHeader from '@/shared/ui/PageHeader.jsx'
import SectionCard from '@/shared/ui/SectionCard.jsx'

const INITIAL_FILTERS = {
  type: '',
  from: '',
  to: '',
  keyword: '',
  sort: DEFAULT_SORT,
}

export default function ActivitiesPage() {
  const [refreshKey, setRefreshKey] = useState(0)
  const [filters, setFilters] = useState(INITIAL_FILTERS)
  const [debouncedKeyword, setDebouncedKeyword] = useState('')
  const [page, setPage] = useState(0)
  const [editingActivity, setEditingActivity] = useState(null)
  const [deletingActivity, setDeletingActivity] = useState(null)
  const [exporting, setExporting] = useState(false)
  const [exportError, setExportError] = useState('')
  const prevKeywordRef = useRef('')

  useEffect(() => {
    const timer = window.setTimeout(() => {
      if (prevKeywordRef.current !== filters.keyword) {
        prevKeywordRef.current = filters.keyword
        setDebouncedKeyword(filters.keyword)
        setPage(0)
      }
    }, 300)
    return () => window.clearTimeout(timer)
  }, [filters.keyword])

  const dateRangeError = validateDateRange(filters.from, filters.to)
  const activeFilters = hasActiveActivityFilters(filters)

  const queryParams = useMemo(
    () =>
      buildActivityQueryParams({
        page,
        size: DEFAULT_PAGE_SIZE,
        sort: filters.sort,
        type: filters.type,
        from: filters.from,
        to: filters.to,
        keyword: debouncedKeyword,
      }),
    [
      page,
      filters.sort,
      filters.type,
      filters.from,
      filters.to,
      debouncedKeyword,
    ],
  )

  const { activities, pagination, loading, error } = useActivities(
    refreshKey,
    queryParams,
    !dateRangeError,
  )

  const handleFilterChange = (patch) => {
    setFilters((prev) => ({ ...prev, ...patch }))
    const onlyKeywordChanged =
      Object.keys(patch).length === 1 && 'keyword' in patch
    if (!onlyKeywordChanged) {
      setPage(0)
    }
    setExportError('')
  }

  const handleResetFilters = () => {
    setFilters(INITIAL_FILTERS)
    prevKeywordRef.current = ''
    setDebouncedKeyword('')
    setPage(0)
    setExportError('')
  }

  const handleExportCsv = async () => {
    if (dateRangeError || exporting) return
    setExporting(true)
    setExportError('')
    try {
      const exportParams = buildExportQueryParams({
        sort: filters.sort,
        type: filters.type,
        from: filters.from,
        to: filters.to,
        keyword: filters.keyword,
      })
      const response = await exportActivitiesCsv(exportParams)
      const blob =
        response.data instanceof Blob
          ? response.data
          : new Blob([response.data], { type: 'text/csv;charset=utf-8;' })
      const url = window.URL.createObjectURL(blob)
      const link = document.createElement('a')
      link.href = url
      link.download = 'activities.csv'
      document.body.appendChild(link)
      link.click()
      link.remove()
      window.setTimeout(() => window.URL.revokeObjectURL(url), 1000)
    } catch (err) {
      console.error(err)
      setExportError(
        err?.apiMessage || 'Unable to export CSV right now. Please try again.',
      )
    } finally {
      setExporting(false)
    }
  }

  const handleActivityAdded = () => {
    setPage(0)
    setRefreshKey((k) => k + 1)
  }

  const handleActivitySaved = () => {
    setRefreshKey((k) => k + 1)
  }

  const handleActivityDeleted = () => {
    if (page > 0 && activities.length <= 1) {
      setPage((prev) => Math.max(0, prev - 1))
    }
    setRefreshKey((k) => k + 1)
  }

  const totalSessions = pagination.totalElements || activities.length
  const pageMinutes = activities.reduce(
    (sum, item) => sum + (Number(item.duration) || 0),
    0,
  )
  const pageCalories = activities.reduce(
    (sum, item) => sum + (Number(item.caloriesBurned) || 0),
    0,
  )
  const isPaginated = pagination.totalPages > 1
  const rangeStart =
    pagination.totalElements === 0 ? 0 : pagination.page * pagination.size + 1
  const rangeEnd = Math.min(
    pagination.totalElements,
    pagination.page * pagination.size + activities.length,
  )

  return (
    <Stack spacing={3}>
      <PageHeader
        title="Training log"
        subtitle="Record workouts, filter history, and export your training volume."
      />

      <Grid container spacing={2}>
        <Grid size={{ xs: 12, sm: 4 }}>
          <MetricTile
            label={activeFilters ? 'Matching sessions' : 'Sessions'}
            value={totalSessions}
            unit="TOTAL"
            accent
            loading={loading}
          />
        </Grid>
        <Grid size={{ xs: 12, sm: 4 }}>
          <MetricTile
            label={isPaginated ? 'Page duration' : 'Total duration'}
            value={pageMinutes}
            unit="MIN"
            loading={loading}
          />
        </Grid>
        <Grid size={{ xs: 12, sm: 4 }}>
          <MetricTile
            label={isPaginated ? 'Page energy' : 'Energy burned'}
            value={pageCalories}
            unit="KCAL"
            loading={loading}
          />
        </Grid>
      </Grid>

      <Grid container spacing={3} alignItems="flex-start">
        <Grid
          size={{ xs: 12, md: 4 }}
          sx={{ position: { md: 'sticky' }, top: { md: 88 } }}
        >
          <SectionCard accent>
            <Typography component="h2" variant="h6" sx={{ fontWeight: 700 }}>
              Log workout
            </Typography>
            <ActivityForm onActivityAdded={handleActivityAdded} />
          </SectionCard>
        </Grid>

        <Grid size={{ xs: 12, md: 8 }}>
          <Stack spacing={2.25} component="section">
            <Box
              sx={{
                display: 'flex',
                flexWrap: 'wrap',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: 1.25,
              }}
            >
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.25 }}>
                <Typography component="h2" variant="h5" sx={{ fontWeight: 700 }}>
                  Recent sessions
                </Typography>
                {!loading && !error && !dateRangeError && (
                  <Chip
                    label={totalSessions}
                    size="small"
                    sx={{
                      height: 22,
                      fontWeight: 700,
                      fontVariantNumeric: 'tabular-nums',
                      bgcolor: 'rgba(224, 36, 56, 0.12)',
                      color: 'primary.light',
                      border: '1px solid rgba(224, 36, 56, 0.32)',
                    }}
                  />
                )}
              </Box>

              {!loading && !error && !dateRangeError && pagination.totalElements > 0 && (
                <Typography
                  variant="caption"
                  sx={{
                    color: 'text.muted',
                    fontWeight: 500,
                    fontVariantNumeric: 'tabular-nums',
                  }}
                >
                  Showing {rangeStart}–{rangeEnd} of {pagination.totalElements}
                </Typography>
              )}
            </Box>

            <ActivityFilters
              filters={filters}
              onChange={handleFilterChange}
              onReset={handleResetFilters}
              hasActiveFilters={activeFilters}
              dateRangeError={dateRangeError}
              onExportCsv={handleExportCsv}
              exporting={exporting}
              exportError={exportError}
            />

            <ActivityList
              activities={activities}
              loading={loading}
              error={error}
              hasActiveFilters={activeFilters}
              onEdit={setEditingActivity}
              onDelete={setDeletingActivity}
            />

            {!loading && !error && pagination.totalPages > 1 && (
              <Box sx={{ display: 'flex', justifyContent: 'center', pt: 1 }}>
                <Pagination
                  count={pagination.totalPages}
                  page={pagination.page + 1}
                  onChange={(_, nextPage) => setPage(nextPage - 1)}
                  color="primary"
                  shape="rounded"
                  size="small"
                />
              </Box>
            )}
          </Stack>
        </Grid>
      </Grid>

      <EditActivityDialog
        activity={editingActivity}
        onClose={() => setEditingActivity(null)}
        onSaved={handleActivitySaved}
      />

      <DeleteActivityDialog
        activity={deletingActivity}
        onClose={() => setDeletingActivity(null)}
        onDeleted={handleActivityDeleted}
      />
    </Stack>
  )
}
