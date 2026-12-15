import {
  Alert,
  Box,
  Card,
  CardActionArea,
  CardContent,
  Chip,
  Grid,
  Skeleton,
  Typography,
} from '@mui/material'
import { useNavigate } from 'react-router'

import { DISPLAY_FONT } from '@/app/theme.js'
import { formatActivityType } from '@/features/activities/activityTypes.js'
import SectionCard from '@/shared/ui/SectionCard.jsx'

const formatShortDate = (value) => {
  if (!value) return null
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return null
  return date.toLocaleDateString(undefined, { month: 'short', day: 'numeric' })
}

const ActivityList = ({ activities = [], loading = false, error = false }) => {
  const navigate = useNavigate()

  if (loading) {
    return (
      <Grid container spacing={2}>
        {[0, 1, 2, 3].map((index) => (
          <Grid key={index} size={{ xs: 12, sm: 6 }}>
            <Card variant="outlined">
              <CardContent sx={{ p: 2.5 }}>
                <Skeleton variant="rounded" width={92} height={24} sx={{ mb: 2 }} />
                <Skeleton variant="text" width="75%" height={36} />
                <Skeleton variant="text" width="45%" />
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>
    )
  }

  if (error) {
    return (
      <Alert severity="error">
        Unable to load activities. Please try again.
      </Alert>
    )
  }

  if (activities.length === 0) {
    return (
      <SectionCard>
        <Typography color="text.secondary">
          No workouts logged yet. Use the form to record your first session.
        </Typography>
      </SectionCard>
    )
  }

  return (
    <Grid container spacing={2}>
      {activities.map((activity) => {
        const shortDate = formatShortDate(activity.createdAt)
        return (
          <Grid key={activity.id} size={{ xs: 12, sm: 6 }}>
            <Card
              variant="outlined"
              sx={{
                height: '100%',
                transition:
                  'border-color 150ms ease, background-color 150ms ease, transform 150ms ease',
                '&:hover': {
                  borderColor: 'rgba(224, 36, 56, 0.45)',
                  bgcolor: '#171A20',
                  transform: 'translateY(-1px)',
                },
              }}
            >
              <CardActionArea
                onClick={() => navigate(`/activities/${activity.id}`)}
                sx={{
                  height: '100%',
                  p: 2.5,
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'stretch',
                  justifyContent: 'space-between',
                  gap: 2.25,
                }}
              >
                <Box
                  sx={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: 1,
                  }}
                >
                  <Chip
                    label={formatActivityType(activity.type)}
                    size="small"
                    sx={{
                      height: 24,
                      borderRadius: '6px',
                      fontSize: '0.72rem',
                      fontWeight: 700,
                      letterSpacing: '0.04em',
                      textTransform: 'uppercase',
                      bgcolor: 'rgba(224, 36, 56, 0.12)',
                      color: 'primary.light',
                      border: '1px solid rgba(224, 36, 56, 0.36)',
                    }}
                  />
                  {shortDate && (
                    <Typography
                      variant="caption"
                      sx={{ color: 'text.muted', fontWeight: 500 }}
                    >
                      {shortDate}
                    </Typography>
                  )}
                </Box>

                <Box
                  sx={{
                    display: 'flex',
                    alignItems: 'flex-end',
                    justifyContent: 'space-between',
                    gap: 2,
                  }}
                >
                  <Box sx={{ display: 'flex', alignItems: 'baseline', gap: 2.5 }}>
                    <Box>
                      <Typography
                        component="span"
                        sx={{
                          fontFamily: DISPLAY_FONT,
                          fontSize: '1.75rem',
                          fontWeight: 700,
                          lineHeight: 1,
                          fontVariantNumeric: 'tabular-nums',
                          color: 'text.primary',
                        }}
                      >
                        {activity.duration}
                      </Typography>
                      <Typography
                        component="span"
                        sx={{
                          ml: 0.5,
                          fontSize: '0.7rem',
                          fontWeight: 600,
                          letterSpacing: '0.08em',
                          color: 'text.muted',
                        }}
                      >
                        MIN
                      </Typography>
                    </Box>

                    <Box>
                      <Typography
                        component="span"
                        sx={{
                          fontFamily: DISPLAY_FONT,
                          fontSize: '1.75rem',
                          fontWeight: 700,
                          lineHeight: 1,
                          fontVariantNumeric: 'tabular-nums',
                          color: 'text.primary',
                        }}
                      >
                        {activity.caloriesBurned}
                      </Typography>
                      <Typography
                        component="span"
                        sx={{
                          ml: 0.5,
                          fontSize: '0.7rem',
                          fontWeight: 600,
                          letterSpacing: '0.08em',
                          color: 'text.muted',
                        }}
                      >
                        KCAL
                      </Typography>
                    </Box>
                  </Box>

                  <Typography
                    variant="caption"
                    sx={{
                      color: 'text.muted',
                      fontWeight: 600,
                      letterSpacing: '0.04em',
                    }}
                  >
                    Details →
                  </Typography>
                </Box>
              </CardActionArea>
            </Card>
          </Grid>
        )
      })}
    </Grid>
  )
}

export default ActivityList
