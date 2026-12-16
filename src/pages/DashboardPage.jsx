import { useState } from 'react'
import { Alert, Box, Button, Chip, Grid, Stack, Typography } from '@mui/material'
import { Link } from 'react-router'

import { formatActivityType } from '@/features/activities/activityTypes.js'
import ActivityMixCard from '@/features/dashboard/components/ActivityMixCard.jsx'
import PersonalRecordsCard from '@/features/dashboard/components/PersonalRecordsCard.jsx'
import StreakHeatmapCard from '@/features/dashboard/components/StreakHeatmapCard.jsx'
import TrendChartCard from '@/features/dashboard/components/TrendChartCard.jsx'
import {
  PERIOD_OPTIONS,
  getDefaultGranularityForPeriod,
} from '@/features/dashboard/dashboardUtils.js'
import { useDashboardStats } from '@/features/dashboard/hooks/useDashboardStats.js'
import MetricTile from '@/shared/ui/MetricTile.jsx'
import PageHeader from '@/shared/ui/PageHeader.jsx'

export default function DashboardPage() {
  const [period, setPeriod] = useState('30d')
  const [granularity, setGranularity] = useState('daily')

  const {
    timezone,
    summary,
    summaryError,
    summaryLoading,
    timeseries,
    timeseriesError,
    timeseriesLoading,
    streak,
    streakError,
    streakLoading,
    personalRecords,
    recordsError,
    recordsLoading,
    retrySummary,
    retryTimeseries,
    retryStreak,
    retryRecords,
  } = useDashboardStats(period, granularity)

  const handlePeriodChange = (nextPeriod) => {
    setPeriod(nextPeriod)
    setGranularity(getDefaultGranularityForPeriod(nextPeriod))
  }

  const windowSubtitle =
    summary?.fromDate && summary?.toDate
      ? `${summary.fromDate} → ${summary.toDate} (${timezone})`
      : `Training telemetry and personal records (${timezone})`

  return (
    <Stack spacing={3}>
      <PageHeader
        title="Performance dashboard"
        subtitle={windowSubtitle}
        action={
          <Stack direction="row" spacing={1.25} alignItems="center" flexWrap="wrap" useFlexGap>
            <Box
              role="group"
              aria-label="Summary period"
              sx={{
                display: 'inline-flex',
                p: 0.4,
                borderRadius: '6px',
                bgcolor: 'background.paper',
                border: '1px solid',
                borderColor: 'divider',
              }}
            >
              {PERIOD_OPTIONS.map((option) => (
                <Button
                  key={option.value}
                  size="small"
                  aria-pressed={period === option.value}
                  onClick={() => handlePeriodChange(option.value)}
                  sx={{
                    px: 1.5,
                    py: 0.45,
                    minWidth: 'auto',
                    fontSize: '0.78rem',
                    fontVariantNumeric: 'tabular-nums',
                    color:
                      period === option.value
                        ? 'primary.contrastText'
                        : 'text.secondary',
                    bgcolor:
                      period === option.value ? 'primary.main' : 'transparent',
                    '&:hover': {
                      bgcolor:
                        period === option.value
                          ? 'primary.dark'
                          : 'rgba(255, 255, 255, 0.05)',
                    },
                  }}
                >
                  {option.label}
                </Button>
              ))}
            </Box>

            <Button
              component={Link}
              to="/activities"
              variant="contained"
              size="small"
              sx={{ py: 0.85, px: 2 }}
            >
              Log workout
            </Button>
          </Stack>
        }
      />

      {summaryError && (
        <Alert
          severity="error"
          action={
            <Button color="inherit" size="small" onClick={retrySummary}>
              Retry
            </Button>
          }
        >
          Unable to load summary KPIs.
        </Alert>
      )}

      <Grid container spacing={2}>
        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
          <MetricTile
            label="Sessions"
            value={summaryError ? '—' : (summary?.totalActivities ?? 0)}
            unit="TOTAL"
            accent
            loading={summaryLoading}
          />
        </Grid>
        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
          <MetricTile
            label="Duration"
            value={
              summaryError
                ? '—'
                : (summary?.totalDurationMinutes ?? 0).toLocaleString()
            }
            unit="MIN"
            loading={summaryLoading}
          />
        </Grid>
        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
          <MetricTile
            label="Energy burned"
            value={
              summaryError
                ? '—'
                : (summary?.totalCaloriesBurned ?? 0).toLocaleString()
            }
            unit="KCAL"
            loading={summaryLoading}
          />
        </Grid>
        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
          <MetricTile
            label="Active days"
            value={summaryError ? '—' : (summary?.activeDays ?? 0)}
            unit="DAYS"
            loading={summaryLoading}
          />
        </Grid>
      </Grid>

      {!summaryLoading && !summaryError && summary && summary.totalActivities > 0 && (
        <Box
          sx={{
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'center',
            gap: 1.5,
          }}
        >
          {summary.favoriteType && (
            <Chip
              label={`Top discipline: ${formatActivityType(summary.favoriteType)}`}
              size="small"
              sx={{
                borderRadius: '6px',
                fontWeight: 600,
                bgcolor: 'rgba(224, 36, 56, 0.12)',
                color: 'primary.light',
                border: '1px solid rgba(224, 36, 56, 0.32)',
              }}
            />
          )}
          <Typography
            variant="caption"
            sx={{ color: 'text.secondary', fontVariantNumeric: 'tabular-nums' }}
          >
            Avg session: {Math.round(summary.avgDurationMinutes || 0)} min ·{' '}
            {Math.round(summary.avgCaloriesBurned || 0)} kcal
          </Typography>
        </Box>
      )}

      <Grid container spacing={3} alignItems="stretch">
        <Grid size={{ xs: 12, md: 8 }}>
          <TrendChartCard
            timeseries={timeseries}
            granularity={granularity}
            onGranularityChange={setGranularity}
            loading={timeseriesLoading}
            error={timeseriesError}
            onRetry={retryTimeseries}
          />
        </Grid>
        <Grid size={{ xs: 12, md: 4 }}>
          <ActivityMixCard
            summary={summary}
            loading={summaryLoading}
            error={summaryError}
          />
        </Grid>
      </Grid>

      <StreakHeatmapCard
        streak={streak}
        loading={streakLoading}
        error={streakError}
        onRetry={retryStreak}
      />

      <PersonalRecordsCard
        records={personalRecords}
        loading={recordsLoading}
        error={recordsError}
        onRetry={retryRecords}
      />
    </Stack>
  )
}
