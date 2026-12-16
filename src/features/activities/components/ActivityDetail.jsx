import { useCallback, useEffect, useRef, useState } from 'react'
import { useNavigate, useParams } from 'react-router'
import {
  Alert,
  Box,
  Button,
  Chip,
  Divider,
  Grid,
  LinearProgress,
  Skeleton,
  Stack,
  Typography,
} from '@mui/material'

import { formatActivityType } from '@/features/activities/activityTypes.js'
import DeleteActivityDialog from '@/features/activities/components/DeleteActivityDialog.jsx'
import EditActivityDialog from '@/features/activities/components/EditActivityDialog.jsx'
import {
  getActivityDetail,
  getActivityRecommendation,
} from '@/shared/api/apiConfig.js'
import MetricTile from '@/shared/ui/MetricTile.jsx'
import SectionCard from '@/shared/ui/SectionCard.jsx'

const POLL_INTERVAL_MS = 4000
const MAX_POLL_ATTEMPTS = 15

function resolveRecommendationStatus(recommendation) {
  if (!recommendation) return null
  if (recommendation.status) return recommendation.status
  if (recommendation.errorMessage && String(recommendation.errorMessage).trim()) {
    return 'FAILED'
  }
  return 'COMPLETED'
}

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
  const navigate = useNavigate()
  const [details, setDetails] = useState(null)
  const [refreshingId, setRefreshingId] = useState(null)
  const [pollCount, setPollCount] = useState(0)
  const [editing, setEditing] = useState(false)
  const [deleting, setDeleting] = useState(false)
  const activeIdRef = useRef(id)
  const inFlightAiRef = useRef(false)
  const refreshingAi = refreshingId === id

  useEffect(() => {
    activeIdRef.current = id
    inFlightAiRef.current = false
  }, [id])

  useEffect(() => {
    let active = true

    Promise.allSettled([getActivityDetail(id), getActivityRecommendation(id)])
      .then(([activityResult, recommendationResult]) => {
        if (!active) return
        setPollCount(0)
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
          recommendationHttpStatus:
            recommendationResult.status === 'rejected'
              ? recommendationResult.reason?.response?.status ?? null
              : 200,
        })
      })

    return () => {
      active = false
    }
  }, [id])

  const fetchRecommendationOnly = useCallback(async () => {
    if (inFlightAiRef.current) return
    const targetId = id
    inFlightAiRef.current = true
    setRefreshingId(targetId)
    try {
      const response = await getActivityRecommendation(targetId)
      if (activeIdRef.current !== targetId) return
      setDetails((prev) =>
        prev && prev.id === targetId
          ? {
              ...prev,
              recommendation: response.data,
              recommendationHttpStatus: 200,
            }
          : prev,
      )
    } catch (error) {
      if (activeIdRef.current !== targetId) return
      setDetails((prev) =>
        prev && prev.id === targetId
          ? {
              ...prev,
              recommendation: null,
              recommendationHttpStatus: error?.response?.status ?? null,
            }
          : prev,
      )
    } finally {
      if (activeIdRef.current === targetId) {
        inFlightAiRef.current = false
        setRefreshingId((current) => (current === targetId ? null : current))
      }
    }
  }, [id])

  const aiStatus =
    details?.id === id
      ? resolveRecommendationStatus(details.recommendation)
      : null

  useEffect(() => {
    if (aiStatus !== 'PENDING' || pollCount >= MAX_POLL_ATTEMPTS) {
      return undefined
    }
    const timer = window.setTimeout(() => {
      setPollCount((count) => count + 1)
      fetchRecommendationOnly()
    }, POLL_INTERVAL_MS)
    return () => window.clearTimeout(timer)
  }, [aiStatus, pollCount, fetchRecommendationOnly])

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

  const { activity, recommendation, recommendationHttpStatus } = details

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
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, flexWrap: 'wrap' }}>
            <Typography variant="body2" color="text.secondary">
              {activity.startTime || activity.createdAt
                ? new Date(activity.startTime || activity.createdAt).toLocaleString()
                : '—'}
            </Typography>
            <Button
              size="small"
              variant="outlined"
              color="inherit"
              onClick={() => setEditing(true)}
              sx={{ color: 'text.secondary' }}
            >
              Edit
            </Button>
            <Button
              size="small"
              variant="outlined"
              color="error"
              onClick={() => setDeleting(true)}
            >
              Delete
            </Button>
          </Box>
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

      {recommendation && aiStatus === 'PENDING' && (
        <SectionCard>
          <Box
            sx={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 1.5,
              mb: 1.5,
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
                AI Coach
              </Typography>
              <Typography component="h2" variant="h5">
                Analyzing session...
              </Typography>
            </Box>
            <Chip
              label="Pending"
              size="small"
              sx={{
                borderRadius: '6px',
                fontWeight: 700,
                textTransform: 'uppercase',
                fontSize: '0.7rem',
                letterSpacing: '0.06em',
                bgcolor: 'rgba(124, 152, 182, 0.14)',
                color: 'info.main',
                border: '1px solid rgba(124, 152, 182, 0.35)',
              }}
            />
          </Box>

          <LinearProgress sx={{ mb: 2, borderRadius: 1 }} />

          <Box
            sx={{
              display: 'flex',
              flexWrap: 'wrap',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 1.5,
            }}
          >
            <Typography variant="body2" color="text.secondary">
              {pollCount >= MAX_POLL_ATTEMPTS
                ? 'Analysis is taking longer than expected. Click refresh to check status.'
                : 'AI Coach is generating your personalized feedback. This updates automatically.'}
            </Typography>
            <Button
              size="small"
              variant="outlined"
              onClick={() => {
                setPollCount(0)
                fetchRecommendationOnly()
              }}
              disabled={refreshingAi}
            >
              {refreshingAi ? 'Checking...' : 'Check again'}
            </Button>
          </Box>
        </SectionCard>
      )}

      {recommendation && aiStatus === 'FAILED' && (
        <SectionCard>
          <Box
            sx={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 1.5,
              mb: 2,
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
                AI Coach
              </Typography>
              <Typography component="h2" variant="h5">
                Analysis Unavailable
              </Typography>
            </Box>
            <Chip
              label="Failed"
              size="small"
              sx={{
                borderRadius: '6px',
                fontWeight: 700,
                textTransform: 'uppercase',
                fontSize: '0.7rem',
                letterSpacing: '0.06em',
                bgcolor: 'rgba(242, 85, 102, 0.14)',
                color: 'error.main',
                border: '1px solid rgba(242, 85, 102, 0.36)',
              }}
            />
          </Box>

          <Alert
            severity="warning"
            action={
              <Button
                color="inherit"
                size="small"
                onClick={fetchRecommendationOnly}
                disabled={refreshingAi}
              >
                {refreshingAi ? 'Checking...' : 'Retry check'}
              </Button>
            }
          >
            {recommendation.errorMessage ||
              'AI analysis could not be completed for this workout session.'}
          </Alert>
        </SectionCard>
      )}

      {recommendation && aiStatus === 'COMPLETED' && (
        <SectionCard>
          <Box
            sx={{
              display: 'flex',
              flexWrap: 'wrap',
              alignItems: 'flex-start',
              justifyContent: 'space-between',
              gap: 1.5,
              mb: 2,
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
                AI Coach
              </Typography>
              <Typography component="h2" variant="h5">
                Performance Analysis
              </Typography>
            </Box>

            {Number(recommendation.tokenCount) > 0 && (
              <Typography
                variant="caption"
                sx={{
                  color: 'text.muted',
                  fontWeight: 600,
                  letterSpacing: '0.06em',
                  textTransform: 'uppercase',
                  fontVariantNumeric: 'tabular-nums',
                }}
              >
                {recommendation.tokenCount} tokens
              </Typography>
            )}
          </Box>

          <Typography
            sx={{
              maxWidth: '68ch',
              lineHeight: 1.7,
              color: 'text.primary',
              whiteSpace: 'pre-line',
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
              borderLeft: '3px solid',
              borderLeftColor: 'warning.main',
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
        <Alert
          severity={recommendationHttpStatus === 404 ? 'info' : 'warning'}
          action={
            <Button
              color="inherit"
              size="small"
              onClick={fetchRecommendationOnly}
              disabled={refreshingAi}
            >
              {refreshingAi ? 'Checking...' : 'Check again'}
            </Button>
          }
        >
          {recommendationHttpStatus === 404
            ? 'No AI recommendation is available for this activity yet.'
            : 'Unable to load the AI recommendation. Please try again.'}
        </Alert>
      )}

      <EditActivityDialog
        activity={editing ? activity : null}
        onClose={() => setEditing(false)}
        onSaved={(updated) => {
          setDetails((prev) =>
            prev && prev.id === id
              ? { ...prev, activity: updated || prev.activity }
              : prev,
          )
        }}
      />

      <DeleteActivityDialog
        activity={deleting ? activity : null}
        onClose={() => setDeleting(false)}
        onDeleted={() => navigate('/activities', { replace: true })}
      />
    </Stack>
  )
}

export default ActivityDetail
