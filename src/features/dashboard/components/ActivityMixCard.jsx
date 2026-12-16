import { Alert, Box, Skeleton, Stack, Typography } from '@mui/material'

import { formatActivityType } from '@/features/activities/activityTypes.js'
import { sortTypeBreakdowns } from '@/features/dashboard/dashboardUtils.js'
import SectionCard from '@/shared/ui/SectionCard.jsx'

export default function ActivityMixCard({ summary, loading, error }) {
  const breakdowns = sortTypeBreakdowns(summary?.byType)

  return (
    <SectionCard sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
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
        Distribution
      </Typography>
      <Typography component="h2" variant="h5" sx={{ mb: 2.5 }}>
        Activity Mix
      </Typography>

      {loading && (
        <Stack spacing={2}>
          {[0, 1, 2, 3].map((idx) => (
            <Box key={idx}>
              <Skeleton variant="text" width="60%" />
              <Skeleton variant="rounded" height={8} sx={{ mt: 0.5 }} />
            </Box>
          ))}
        </Stack>
      )}

      {!loading && error && (
        <Alert severity="error">Unable to load activity breakdown.</Alert>
      )}

      {!loading && !error && breakdowns.length === 0 && (
        <Box
          sx={{
            flex: 1,
            display: 'grid',
            placeItems: 'center',
            borderRadius: '6px',
            border: '1px dashed',
            borderColor: 'divider',
            p: 2,
          }}
        >
          <Typography variant="body2" color="text.secondary" textAlign="center">
            Log workouts to see your discipline breakdown.
          </Typography>
        </Box>
      )}

      {!loading && !error && breakdowns.length > 0 && (
        <Stack spacing={2}>
          {breakdowns.slice(0, 6).map((item, idx) => (
            <Box key={item.type}>
              <Box
                sx={{
                  display: 'flex',
                  alignItems: 'baseline',
                  justifyContent: 'space-between',
                  gap: 1,
                  mb: 0.65,
                }}
              >
                <Typography
                  variant="body2"
                  sx={{ fontWeight: 600, color: 'text.primary' }}
                >
                  {formatActivityType(item.type)}
                </Typography>
                <Typography
                  variant="caption"
                  sx={{
                    color: 'text.secondary',
                    fontVariantNumeric: 'tabular-nums',
                  }}
                >
                  {item.count} {item.count === 1 ? 'session' : 'sessions'} ·{' '}
                  {item.sharePct}%
                </Typography>
              </Box>
              <Box
                sx={{
                  height: 7,
                  borderRadius: '4px',
                  bgcolor: '#1B1E24',
                  overflow: 'hidden',
                }}
              >
                <Box
                  sx={{
                    height: '100%',
                    width: `${Math.max(4, item.sharePct)}%`,
                    bgcolor: idx === 0 ? 'primary.main' : 'rgba(224, 36, 56, 0.55)',
                    borderRadius: '4px',
                  }}
                />
              </Box>
              <Typography
                variant="caption"
                sx={{
                  display: 'block',
                  mt: 0.4,
                  color: 'text.muted',
                  fontVariantNumeric: 'tabular-nums',
                }}
              >
                {item.totalDurationMinutes.toLocaleString()} min ·{' '}
                {item.totalCaloriesBurned.toLocaleString()} kcal
              </Typography>
            </Box>
          ))}
        </Stack>
      )}
    </SectionCard>
  )
}
