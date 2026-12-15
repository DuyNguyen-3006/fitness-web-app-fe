import { useEffect, useState } from 'react'
import { useParams } from 'react-router'
import {
  Alert,
  Box,
  Chip,
  Divider,
  Grid,
  Skeleton,
  Stack,
  Typography,
} from '@mui/material'

import { formatActivityType } from '@/features/activities/activityTypes.js'
import {
  getActivityDetail,
  getActivityRecommendation,
} from '@/shared/api/apiConfig.js'
import MetricTile from '@/shared/ui/MetricTile.jsx'
import SectionCard from '@/shared/ui/SectionCard.jsx'

function CoachingList({ title, items, markerColor }) {
  return (
    <Box>
      <Typography
        component="h3"
        sx={{
          fontSize: '0.75rem',
          fontWeight: 700,
          letterSpacing: '0.08em',
          textTransform: 'uppercase',
          color: 'text.secondary',
          mb: 1.5,
        }}
      >
        {title}
      </Typography>
      <Stack spacing={1.25}>
        {items?.map((item, index) => (
          <Box
            key={index}
            sx={{ display: 'flex', alignItems: 'flex-start', gap: 1.25 }}
          >
            <Box
              sx={{
                width: 6,
                height: 6,
                borderRadius: '2px',
                bgcolor: markerColor,
                mt: '0.55em',
                flexShrink: 0,
              }}
            />
            <Typography
              variant="body2"
              sx={{ color: 'text.primary', lineHeight: 1.65 }}
            >
              {item}
            </Typography>
          </Box>
        ))}
      </Stack>
    </Box>
  )
}

const ActivityDetail = () => {
  const { id } = useParams()
  const [details, setDetails] = useState(null)

  useEffect(() => {
    let active = true

    Promise.allSettled([getActivityDetail(id), getActivityRecommendation(id)])
      .then(([activityResult, recommendationResult]) => {
        if (!active) return
        setDetails({
          id,
          activity:
            activityResult.status === 'fulfilled'
              ? activityResult.value.data
              : null,
          recommendation:
            recommendationResult.status === 'fulfilled'
              ? recommendationResult.value.data
              : null,
          recommendationStatus:
            recommendationResult.status === 'rejected'
              ? recommendationResult.reason.response?.status
              : null,
        })
      })

    return () => {
      active = false
    }
  }, [id])

  if (details?.id !== id) {
    return (
      <Stack spacing={3}>
        <SectionCard accent>
          <Skeleton variant="rounded" width={110} height={24} sx={{ mb: 2.5 }} />
          <Grid container spacing={2}>
            {[0, 1, 2].map((index) => (
              <Grid key={index} size={{ xs: 12, sm: 4 }}>
                <MetricTile label="Loading" value="—" loading />
              </Grid>
            ))}
          </Grid>
        </SectionCard>
        <SectionCard>
          <Skeleton variant="text" width="30%" height={28} sx={{ mb: 1.5 }} />
          <Skeleton variant="text" width="90%" />
          <Skeleton variant="text" width="84%" />
          <Skeleton variant="text" width="76%" />
        </SectionCard>
      </Stack>
    )
  }

  const { activity, recommendation, recommendationStatus } = details

  if (!activity) {
    return (
      <Alert severity="error">
        Unable to load activity details. Please try again.
      </Alert>
    )
  }

  const duration = Number(activity.duration)
  const calories =
    activity.caloriesBurned != null ? Number(activity.caloriesBurned) : null
  const burnRate =
    duration > 0 && calories != null && !Number.isNaN(calories)
      ? (calories / duration).toFixed(1)
      : '—'

  return (
    <Stack spacing={3}>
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
          <Chip
            label={formatActivityType(activity.type ?? activity.activityType)}
            size="small"
            sx={{
              height: 26,
              borderRadius: '6px',
              fontSize: '0.75rem',
              fontWeight: 700,
              letterSpacing: '0.05em',
              textTransform: 'uppercase',
              bgcolor: 'rgba(224, 36, 56, 0.12)',
              color: 'primary.light',
              border: '1px solid rgba(224, 36, 56, 0.36)',
            }}
          />
          <Typography variant="body2" color="text.secondary">
            {activity.createdAt
              ? new Date(activity.createdAt).toLocaleString()
              : '—'}
          </Typography>
        </Box>

        <Grid container spacing={2}>
          <Grid size={{ xs: 12, sm: 4 }}>
            <MetricTile
              label="Duration"
              value={activity.duration ?? '—'}
              unit="MIN"
            />
          </Grid>
          <Grid size={{ xs: 12, sm: 4 }}>
            <MetricTile
              label="Calories burned"
              value={activity.caloriesBurned ?? '—'}
              unit="KCAL"
            />
          </Grid>
          <Grid size={{ xs: 12, sm: 4 }}>
            <MetricTile
              label="Burn rate"
              value={burnRate}
              unit="KCAL/MIN"
              accent
            />
          </Grid>
        </Grid>
      </SectionCard>

      {recommendation && (
        <SectionCard>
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
            AI Coach
          </Typography>
          <Typography component="h2" variant="h5" sx={{ mb: 2 }}>
            Performance Analysis
          </Typography>

          <Typography
            sx={{
              maxWidth: '68ch',
              lineHeight: 1.7,
              color: 'text.primary',
            }}
          >
            {recommendation.recommendation}
          </Typography>

          <Divider sx={{ my: 3 }} />

          <Grid container spacing={3}>
            <Grid size={{ xs: 12, md: 6 }}>
              <CoachingList
                title="Improvements"
                items={recommendation.improvements}
                markerColor="primary.main"
              />
            </Grid>
            <Grid size={{ xs: 12, md: 6 }}>
              <CoachingList
                title="Suggestions"
                items={recommendation.suggestions}
                markerColor="text.secondary"
              />
            </Grid>
          </Grid>

          <Box
            sx={{
              mt: 3,
              p: 2.5,
              borderRadius: '6px',
              bgcolor: 'rgba(229, 169, 59, 0.06)',
              border: '1px solid rgba(229, 169, 59, 0.22)',
              borderLeft: '3px solid #E5A93B',
            }}
          >
            <Typography
              component="h3"
              sx={{
                fontSize: '0.75rem',
                fontWeight: 700,
                letterSpacing: '0.08em',
                textTransform: 'uppercase',
                color: 'warning.main',
                mb: 1.25,
              }}
            >
              Safety Guidelines
            </Typography>
            <Stack spacing={1}>
              {recommendation.safety?.map((safety, index) => (
                <Typography
                  key={index}
                  variant="body2"
                  sx={{ color: 'text.primary', lineHeight: 1.6 }}
                >
                  &bull; {safety}
                </Typography>
              ))}
            </Stack>
          </Box>
        </SectionCard>
      )}

      {!recommendation && (
        <Alert severity={recommendationStatus === 404 ? 'info' : 'warning'}>
          {recommendationStatus === 404
            ? 'No AI recommendation is available for this activity yet.'
            : 'Unable to load the AI recommendation. Please try again.'}
        </Alert>
      )}
    </Stack>
  )
}

export default ActivityDetail
