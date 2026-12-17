import {
  Alert,
  Box,
  Button,
  Chip,
  Grid,
  LinearProgress,
  Skeleton,
  Stack,
  Typography,
} from '@mui/material'
import { Link } from 'react-router'

import {
  clampProgressPercent,
  formatBadgeCategory,
} from '@/features/goals/goalUtils.js'
import SectionCard from '@/shared/ui/SectionCard.jsx'

export default function BadgeGallery({
  achievements,
  loading,
  error,
  onRetry,
}) {
  const unlocked = Array.isArray(achievements?.unlocked)
    ? achievements.unlocked
    : []
  const inProgress = Array.isArray(achievements?.inProgress)
    ? achievements.inProgress
    : []

  return (
    <SectionCard>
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
            Milestones
          </Typography>
          <Typography component="h2" variant="h5">
            Achievements &amp; Badges
          </Typography>
        </Box>

        {!loading && !error && achievements && (
          <Chip
            label={`${achievements.unlockedCount ?? 0} / ${achievements.totalBadges ?? 0} unlocked`}
            size="small"
            sx={{
              borderRadius: '6px',
              fontWeight: 700,
              fontVariantNumeric: 'tabular-nums',
              bgcolor: 'rgba(224, 36, 56, 0.12)',
              color: 'primary.light',
              border: '1px solid rgba(224, 36, 56, 0.36)',
            }}
          />
        )}
      </Box>

      {loading && (
        <Grid container spacing={2}>
          {[0, 1, 2, 3].map((idx) => (
            <Grid key={idx} size={{ xs: 12, sm: 6, md: 4 }}>
              <Skeleton variant="rounded" height={126} />
            </Grid>
          ))}
        </Grid>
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
          Unable to load achievements.
        </Alert>
      )}

      {!loading && !error && (
        <Stack spacing={3}>
          <Box>
            <Typography
              sx={{
                fontSize: '0.72rem',
                fontWeight: 700,
                letterSpacing: '0.08em',
                textTransform: 'uppercase',
                color: 'text.secondary',
                mb: 1.5,
              }}
            >
              Unlocked ({unlocked.length})
            </Typography>

            {unlocked.length === 0 ? (
              <Typography variant="body2" color="text.secondary">
                No badges unlocked yet. Complete your first workout to unlock
                your first achievement.
              </Typography>
            ) : (
              <Grid container spacing={2}>
                {unlocked.map((badge) => (
                  <Grid key={badge.code} size={{ xs: 12, sm: 6, md: 4 }}>
                    <Box
                      sx={{
                        p: 2,
                        height: '100%',
                        borderRadius: '8px',
                        bgcolor: '#1B1E24',
                        border: '1px solid rgba(224, 36, 56, 0.32)',
                        borderTop: '2px solid',
                        borderTopColor: 'primary.main',
                        display: 'flex',
                        flexDirection: 'column',
                        justifyContent: 'space-between',
                        gap: 1.25,
                      }}
                    >
                      <Box>
                        <Box
                          sx={{
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'space-between',
                            gap: 1,
                            mb: 0.75,
                          }}
                        >
                          <Typography
                            variant="caption"
                            sx={{
                              fontWeight: 700,
                              letterSpacing: '0.06em',
                              textTransform: 'uppercase',
                              color: 'warning.main',
                            }}
                          >
                            {formatBadgeCategory(badge.category)}
                          </Typography>
                          {badge.unlockedAt && (
                            <Typography
                              variant="caption"
                              sx={{
                                color: 'text.muted',
                                fontVariantNumeric: 'tabular-nums',
                              }}
                            >
                              {new Date(badge.unlockedAt).toLocaleDateString()}
                            </Typography>
                          )}
                        </Box>

                        <Typography
                          variant="subtitle1"
                          sx={{ fontWeight: 700, color: 'text.primary' }}
                        >
                          {badge.title}
                        </Typography>
                        <Typography
                          variant="caption"
                          sx={{
                            display: 'block',
                            mt: 0.5,
                            color: 'text.secondary',
                            lineHeight: 1.5,
                          }}
                        >
                          {badge.description}
                        </Typography>
                      </Box>

                      {badge.triggerActivityId && (
                        <Box>
                          <Button
                            component={Link}
                            to={`/activities/${encodeURIComponent(badge.triggerActivityId)}`}
                            size="small"
                            sx={{
                              p: 0,
                              minWidth: 'auto',
                              fontSize: '0.75rem',
                              color: 'primary.light',
                            }}
                          >
                            View session →
                          </Button>
                        </Box>
                      )}
                    </Box>
                  </Grid>
                ))}
              </Grid>
            )}
          </Box>

          {inProgress.length > 0 && (
            <Box>
              <Typography
                sx={{
                  fontSize: '0.72rem',
                  fontWeight: 700,
                  letterSpacing: '0.08em',
                  textTransform: 'uppercase',
                  color: 'text.secondary',
                  mb: 1.5,
                }}
              >
                Next Milestones ({inProgress.length})
              </Typography>

              <Grid container spacing={2}>
                {inProgress.map((item) => {
                  const pct = clampProgressPercent(item.progressPercent)
                  return (
                    <Grid key={item.code} size={{ xs: 12, sm: 6, md: 4 }}>
                      <Box
                        sx={{
                          p: 2,
                          height: '100%',
                          borderRadius: '8px',
                          bgcolor: 'background.default',
                          border: '1px solid',
                          borderColor: 'divider',
                          display: 'flex',
                          flexDirection: 'column',
                          justifyContent: 'space-between',
                          gap: 1.5,
                        }}
                      >
                        <Box>
                          <Typography
                            variant="caption"
                            sx={{
                              fontWeight: 700,
                              letterSpacing: '0.06em',
                              textTransform: 'uppercase',
                              color: 'text.muted',
                            }}
                          >
                            {formatBadgeCategory(item.category)}
                          </Typography>
                          <Typography
                            variant="subtitle2"
                            sx={{
                              fontWeight: 700,
                              color: 'text.primary',
                              mt: 0.5,
                            }}
                          >
                            {item.title}
                          </Typography>
                          <Typography
                            variant="caption"
                            sx={{
                              display: 'block',
                              mt: 0.4,
                              color: 'text.secondary',
                              lineHeight: 1.5,
                            }}
                          >
                            {item.description}
                          </Typography>
                        </Box>

                        <Box>
                          <Box
                            sx={{
                              display: 'flex',
                              justifyContent: 'space-between',
                              mb: 0.5,
                            }}
                          >
                            <Typography
                              variant="caption"
                              sx={{
                                color: 'text.secondary',
                                fontVariantNumeric: 'tabular-nums',
                              }}
                            >
                              {Number(item.currentValue).toLocaleString()} /{' '}
                              {Number(item.targetValue).toLocaleString()}
                            </Typography>
                            <Typography
                              variant="caption"
                              sx={{
                                color: 'text.muted',
                                fontWeight: 700,
                                fontVariantNumeric: 'tabular-nums',
                              }}
                            >
                              {pct}%
                            </Typography>
                          </Box>
                          <LinearProgress
                            variant="determinate"
                            value={pct}
                            sx={{
                              height: 6,
                              borderRadius: '3px',
                              bgcolor: 'rgba(255, 255, 255, 0.06)',
                            }}
                          />
                        </Box>
                      </Box>
                    </Grid>
                  )
                })}
              </Grid>
            </Box>
          )}
        </Stack>
      )}
    </SectionCard>
  )
}
