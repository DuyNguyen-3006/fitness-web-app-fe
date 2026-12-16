import { useState } from 'react'
import {
  Alert,
  Box,
  Button,
  Skeleton,
  Stack,
  Tooltip,
  Typography,
} from '@mui/material'

import { DISPLAY_FONT } from '@/app/theme.js'
import {
  GRANULARITY_OPTIONS,
  METRIC_OPTIONS,
  formatBucketTick,
} from '@/features/dashboard/dashboardUtils.js'
import SectionCard from '@/shared/ui/SectionCard.jsx'

function pickAxisLabels(points, granularity) {
  if (!points.length) return []
  if (points.length <= 5) {
    return points.map((pt) => formatBucketTick(pt, granularity))
  }
  const indices = [
    0,
    Math.round((points.length - 1) * 0.25),
    Math.round((points.length - 1) * 0.5),
    Math.round((points.length - 1) * 0.75),
    points.length - 1,
  ]
  const uniqueIndices = [...new Set(indices)]
  return uniqueIndices.map((idx) => formatBucketTick(points[idx], granularity))
}

export default function TrendChartCard({
  timeseries,
  granularity,
  onGranularityChange,
  loading,
  error,
  onRetry,
}) {
  const [metricKey, setMetricKey] = useState('totalCaloriesBurned')
  const activeMetric =
    METRIC_OPTIONS.find((item) => item.value === metricKey) || METRIC_OPTIONS[0]

  const points = Array.isArray(timeseries?.points) ? timeseries.points : []
  const values = points.map((pt) => Number(pt?.[metricKey]) || 0)
  const maxVal = values.reduce((max, val) => (val > max ? val : max), 0)
  const totalVal = values.reduce((sum, val) => sum + val, 0)
  const hasAnyVolume = totalVal > 0
  const axisLabels = pickAxisLabels(points, granularity)
  const needsHorizontalScroll = points.length > 35
  const barGap = points.length > 20 ? '3px' : '6px'

  return (
    <SectionCard sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
      <Box
        sx={{
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'flex-start',
          justifyContent: 'space-between',
          gap: 1.5,
          mb: 2.5,
        }}
      >
        <Box>
          <Typography
            sx={{
              fontSize: '0.72rem',
              fontWeight: 700,
              letterSpacing: '0.08em',
              textTransform: 'uppercase',
              color: 'primary.light',
              mb: 0.5,
            }}
          >
            Volume Trend
          </Typography>
          <Typography component="h2" variant="h5">
            Training Output
          </Typography>
          {timeseries?.from && timeseries?.to && (
            <Typography
              variant="caption"
              sx={{
                display: 'block',
                mt: 0.25,
                color: 'text.muted',
                fontVariantNumeric: 'tabular-nums',
              }}
            >
              {timeseries.from} → {timeseries.to}
            </Typography>
          )}
        </Box>

        <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
          <Box
            role="group"
            aria-label="Chart metric"
            sx={{
              display: 'inline-flex',
              p: 0.35,
              borderRadius: '6px',
              bgcolor: '#1B1E24',
              border: '1px solid',
              borderColor: 'divider',
            }}
          >
            {METRIC_OPTIONS.map((option) => (
              <Button
                key={option.value}
                size="small"
                aria-pressed={metricKey === option.value}
                onClick={() => setMetricKey(option.value)}
                sx={{
                  px: 1.25,
                  py: 0.35,
                  minWidth: 'auto',
                  fontSize: '0.74rem',
                  color:
                    metricKey === option.value
                      ? 'primary.contrastText'
                      : 'text.secondary',
                  bgcolor:
                    metricKey === option.value ? 'primary.main' : 'transparent',
                  '&:hover': {
                    bgcolor:
                      metricKey === option.value
                        ? 'primary.dark'
                        : 'rgba(255, 255, 255, 0.05)',
                  },
                }}
              >
                {option.label}
              </Button>
            ))}
          </Box>

          <Box
            role="group"
            aria-label="Chart granularity"
            sx={{
              display: 'inline-flex',
              p: 0.35,
              borderRadius: '6px',
              bgcolor: '#1B1E24',
              border: '1px solid',
              borderColor: 'divider',
            }}
          >
            {GRANULARITY_OPTIONS.map((option) => (
              <Button
                key={option.value}
                size="small"
                aria-pressed={granularity === option.value}
                onClick={() => onGranularityChange(option.value)}
                sx={{
                  px: 1.25,
                  py: 0.35,
                  minWidth: 'auto',
                  fontSize: '0.74rem',
                  color:
                    granularity === option.value
                      ? 'text.primary'
                      : 'text.secondary',
                  bgcolor:
                    granularity === option.value
                      ? 'rgba(255, 255, 255, 0.09)'
                      : 'transparent',
                }}
              >
                {option.label}
              </Button>
            ))}
          </Box>
        </Stack>
      </Box>

      {loading && (
        <Box sx={{ flex: 1 }}>
          <Skeleton variant="rounded" height={210} />
        </Box>
      )}

      {!loading && error && (
        <Alert
          severity="error"
          action={
            onRetry && (
              <Button color="inherit" size="small" onClick={onRetry}>
                Retry
              </Button>
            )
          }
        >
          Unable to load training trend data.
        </Alert>
      )}

      {!loading && !error && (!points.length || !hasAnyVolume) && (
        <Box
          sx={{
            flex: 1,
            minHeight: 190,
            display: 'grid',
            placeItems: 'center',
            borderRadius: '6px',
            border: '1px dashed',
            borderColor: 'divider',
            px: 2,
          }}
        >
          <Typography variant="body2" color="text.secondary" textAlign="center">
            No workout volume recorded in this window yet.
          </Typography>
        </Box>
      )}

      {!loading && !error && points.length > 0 && hasAnyVolume && (
        <Box sx={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 1.5 }}>
          <Box
            sx={{
              display: 'flex',
              alignItems: 'baseline',
              gap: 2.5,
              flexWrap: 'wrap',
            }}
          >
            <Box>
              <Typography
                component="span"
                sx={{
                  fontFamily: DISPLAY_FONT,
                  fontSize: '1.65rem',
                  fontWeight: 700,
                  fontVariantNumeric: 'tabular-nums',
                  color: 'text.primary',
                }}
              >
                {totalVal.toLocaleString()}
              </Typography>
              <Typography
                component="span"
                sx={{
                  ml: 0.75,
                  fontSize: '0.7rem',
                  fontWeight: 600,
                  letterSpacing: '0.08em',
                  color: 'text.muted',
                }}
              >
                {activeMetric.unit} TOTAL
              </Typography>
            </Box>

            <Typography
              variant="caption"
              sx={{
                color: 'text.secondary',
                fontVariantNumeric: 'tabular-nums',
              }}
            >
              Peak: {maxVal.toLocaleString()} {activeMetric.unit.toLowerCase()}
            </Typography>
          </Box>

          <Box sx={{ overflowX: 'auto', pt: 1, pb: 0.5 }}>
            <Box
              sx={{
                minWidth: needsHorizontalScroll ? points.length * 10 : '100%',
              }}
            >
              <Box
                sx={{
                  position: 'relative',
                  height: 176,
                  display: 'flex',
                  alignItems: 'flex-end',
                  gap: barGap,
                  borderBottom: '1px solid',
                  borderColor: 'divider',
                  backgroundImage:
                    'linear-gradient(to bottom, rgba(255,255,255,0.06) 1px, transparent 1px)',
                  backgroundSize: '100% 44px',
                }}
              >
                {points.map((point, index) => {
                  const value = Number(point?.[metricKey]) || 0
                  const heightPct =
                    maxVal > 0
                      ? Math.max(value > 0 ? 4 : 0, (value / maxVal) * 100)
                      : 0
                  const tickLabel = formatBucketTick(point, granularity)

                  return (
                    <Tooltip
                      key={`${point.bucketStart || index}`}
                      arrow
                      placement="top"
                      title={
                        <Box sx={{ py: 0.25 }}>
                          <Typography
                            variant="caption"
                            sx={{ fontWeight: 700, display: 'block' }}
                          >
                            {point.label || point.bucketStart}
                          </Typography>
                          <Typography
                            variant="caption"
                            sx={{
                              display: 'block',
                              fontVariantNumeric: 'tabular-nums',
                            }}
                          >
                            {point.count}{' '}
                            {point.count === 1 ? 'session' : 'sessions'} ·{' '}
                            {point.totalDurationMinutes} min ·{' '}
                            {point.totalCaloriesBurned} kcal
                          </Typography>
                        </Box>
                      }
                    >
                      <Box
                        role="img"
                        tabIndex={0}
                        aria-label={`${tickLabel}: ${value} ${activeMetric.unit}`}
                        sx={{
                          flex: 1,
                          height: '100%',
                          display: 'flex',
                          alignItems: 'flex-end',
                          minWidth: needsHorizontalScroll ? 6 : 0,
                          outline: 'none',
                          '&:focus-visible > div': {
                            bgcolor: 'primary.light',
                            outline: '2px solid',
                            outlineColor: 'primary.light',
                            outlineOffset: '1px',
                          },
                        }}
                      >
                        <Box
                          sx={{
                            width: '100%',
                            height: `${heightPct}%`,
                            bgcolor:
                              value > 0
                                ? 'primary.main'
                                : 'rgba(255, 255, 255, 0.05)',
                            minHeight: value === 0 ? '2px' : undefined,
                            borderRadius: '3px 3px 0 0',
                            transition:
                              'background-color 150ms ease, opacity 150ms ease',
                            '&:hover': {
                              bgcolor:
                                value > 0
                                  ? 'primary.light'
                                  : 'rgba(255, 255, 255, 0.12)',
                            },
                          }}
                        />
                      </Box>
                    </Tooltip>
                  )
                })}
              </Box>

              <Box
                sx={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: 1.5,
                  mt: 1,
                }}
              >
                {axisLabels.map((label, index) => (
                  <Typography
                    key={`axis-${index}-${label}`}
                    variant="caption"
                    sx={{
                      fontSize: '0.7rem',
                      color: 'text.muted',
                      whiteSpace: 'nowrap',
                      fontVariantNumeric: 'tabular-nums',
                    }}
                  >
                    {label}
                  </Typography>
                ))}
              </Box>
            </Box>
          </Box>
        </Box>
      )}
    </SectionCard>
  )
}
