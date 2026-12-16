import {
  Alert,
  Box,
  Button,
  Chip,
  Grid,
  Skeleton,
  Stack,
  Tooltip,
  Typography,
} from '@mui/material'

import { DISPLAY_FONT } from '@/app/theme.js'
import {
  buildHeatmapColumns,
  getHeatmapLevelColor,
} from '@/features/dashboard/dashboardUtils.js'
import SectionCard from '@/shared/ui/SectionCard.jsx'

const WEEKDAY_LABELS = ['Mon', '', 'Wed', '', 'Fri', '', 'Sun']

function StreakStat({ label, value, unit, highlight }) {
  return (
    <Box
      sx={{
        p: 2,
        borderRadius: '6px',
        bgcolor: '#1B1E24',
        border: '1px solid',
        borderColor: highlight ? 'rgba(224, 36, 56, 0.36)' : 'divider',
      }}
    >
      <Typography
        sx={{
          fontSize: '0.7rem',
          fontWeight: 700,
          letterSpacing: '0.08em',
          textTransform: 'uppercase',
          color: 'text.secondary',
          mb: 0.75,
        }}
      >
        {label}
      </Typography>
      <Box sx={{ display: 'flex', alignItems: 'baseline', gap: 0.75 }}>
        <Typography
          component="span"
          sx={{
            fontFamily: DISPLAY_FONT,
            fontSize: '2rem',
            fontWeight: 800,
            lineHeight: 1,
            fontVariantNumeric: 'tabular-nums',
            color: highlight ? 'primary.light' : 'text.primary',
          }}
        >
          {value}
        </Typography>
        <Typography
          component="span"
          sx={{
            fontSize: '0.72rem',
            fontWeight: 600,
            letterSpacing: '0.08em',
            color: 'text.muted',
          }}
        >
          {unit}
        </Typography>
      </Box>
    </Box>
  )
}

export default function StreakHeatmapCard({ streak, loading, error, onRetry }) {
  const columns = buildHeatmapColumns(streak?.heatmap)

  return (
    <SectionCard accent>
      <Box
        sx={{
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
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
            Consistency
          </Typography>
          <Typography component="h2" variant="h5">
            Streak &amp; 90-Day Activity Heatmap
          </Typography>
        </Box>

        {!loading && !error && streak && (
          <Chip
            label={streak.activeToday ? 'Active today' : 'Rest day so far'}
            size="small"
            sx={{
              borderRadius: '6px',
              fontSize: '0.72rem',
              fontWeight: 700,
              letterSpacing: '0.05em',
              textTransform: 'uppercase',
              bgcolor: streak.activeToday
                ? 'rgba(52, 199, 123, 0.14)'
                : 'rgba(255, 255, 255, 0.05)',
              color: streak.activeToday ? 'success.main' : 'text.secondary',
              border: '1px solid',
              borderColor: streak.activeToday
                ? 'rgba(52, 199, 123, 0.35)'
                : 'divider',
            }}
          />
        )}
      </Box>

      {loading && (
        <Stack spacing={2.5}>
          <Grid container spacing={2}>
            {[0, 1, 2].map((i) => (
              <Grid key={i} size={{ xs: 12, sm: 4 }}>
                <Skeleton variant="rounded" height={84} />
              </Grid>
            ))}
          </Grid>
          <Skeleton variant="rounded" height={124} />
        </Stack>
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
          Unable to load streak and 90-day heatmap.
        </Alert>
      )}

      {!loading && !error && streak && (
        <Stack spacing={3}>
          <Grid container spacing={2}>
            <Grid size={{ xs: 12, sm: 4 }}>
              <StreakStat
                label="Current streak"
                value={streak.currentStreak ?? 0}
                unit="DAYS"
                highlight={(streak.currentStreak ?? 0) > 0}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 4 }}>
              <StreakStat
                label="Longest streak"
                value={streak.longestStreak ?? 0}
                unit="DAYS"
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 4 }}>
              <StreakStat
                label="Active this week"
                value={`${streak.activeDaysThisWeek ?? 0}/7`}
                unit="DAYS"
              />
            </Grid>
          </Grid>

          <Box>
            <Box
              sx={{
                display: 'flex',
                alignItems: 'flex-start',
                gap: 1.25,
                overflowX: 'auto',
                pb: 1,
              }}
            >
              <Box
                sx={{
                  display: 'grid',
                  gridTemplateRows: 'repeat(7, 14px)',
                  gap: '4px',
                  pr: 0.5,
                  flexShrink: 0,
                }}
              >
                {WEEKDAY_LABELS.map((day, index) => (
                  <Typography
                    key={index}
                    variant="caption"
                    sx={{
                      fontSize: '0.65rem',
                      lineHeight: '14px',
                      color: 'text.muted',
                    }}
                  >
                    {day}
                  </Typography>
                ))}
              </Box>

              <Box sx={{ display: 'flex', gap: '4px' }}>
                {columns.map((column, colIndex) => (
                  <Box
                    key={`col-${colIndex}`}
                    sx={{
                      display: 'grid',
                      gridTemplateRows: 'repeat(7, 14px)',
                      gap: '4px',
                    }}
                  >
                    {column.map((day, rowIndex) => {
                      if (!day) {
                        return (
                          <Box
                            key={`empty-${colIndex}-${rowIndex}`}
                            sx={{ width: 14, height: 14 }}
                          />
                        )
                      }
                      return (
                        <Tooltip
                          key={day.date}
                          arrow
                          placement="top"
                          title={
                            <Box sx={{ py: 0.25 }}>
                              <Typography
                                variant="caption"
                                sx={{ fontWeight: 700, display: 'block' }}
                              >
                                {day.date}
                              </Typography>
                              <Typography
                                variant="caption"
                                sx={{
                                  display: 'block',
                                  fontVariantNumeric: 'tabular-nums',
                                }}
                              >
                                {day.count === 0
                                  ? 'No workouts'
                                  : `${day.count} ${day.count === 1 ? 'session' : 'sessions'} · ${day.totalDurationMinutes} min · ${day.totalCaloriesBurned} kcal`}
                              </Typography>
                            </Box>
                          }
                        >
                          <Box
                            aria-label={`${day.date}: ${day.count} sessions`}
                            sx={{
                              width: 14,
                              height: 14,
                              borderRadius: '3px',
                              bgcolor: getHeatmapLevelColor(day.intensityLevel),
                              border: '1px solid rgba(255, 255, 255, 0.06)',
                              transition: 'transform 150ms ease, border-color 150ms ease',
                              '&:hover': {
                                transform: 'scale(1.18)',
                                borderColor: 'rgba(255, 255, 255, 0.4)',
                              },
                            }}
                          />
                        </Tooltip>
                      )
                    })}
                  </Box>
                ))}
              </Box>
            </Box>

            <Box
              sx={{
                display: 'flex',
                flexWrap: 'wrap',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: 1,
                mt: 1,
              }}
            >
              <Typography variant="caption" color="text.muted">
                {streak.lastActiveDate
                  ? `Last active: ${streak.lastActiveDate}`
                  : 'Log your first workout to start a streak.'}
              </Typography>

              <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                <Typography
                  variant="caption"
                  sx={{ color: 'text.muted', fontSize: '0.68rem', mr: 0.5 }}
                >
                  Less
                </Typography>
                {[0, 1, 2, 3, 4].map((level) => (
                  <Box
                    key={level}
                    sx={{
                      width: 12,
                      height: 12,
                      borderRadius: '2px',
                      bgcolor: getHeatmapLevelColor(level),
                      border: '1px solid rgba(255, 255, 255, 0.08)',
                    }}
                  />
                ))}
                <Typography
                  variant="caption"
                  sx={{ color: 'text.muted', fontSize: '0.68rem', ml: 0.5 }}
                >
                  More
                </Typography>
              </Box>
            </Box>
          </Box>
        </Stack>
      )}
    </SectionCard>
  )
}
