import { useState } from 'react'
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

import { DISPLAY_FONT } from '@/app/theme.js'
import { formatActivityType } from '@/features/activities/activityTypes.js'
import {
  clampProgressPercent,
  formatGoalMetric,
  formatGoalPeriod,
} from '@/features/goals/goalUtils.js'
import { deleteGoal, updateGoal } from '@/shared/api/apiConfig.js'
import SectionCard from '@/shared/ui/SectionCard.jsx'

export default function GoalProgressList({
  goals = [],
  progress = [],
  loading,
  error,
  onEdit,
  onChanged,
  onRetry,
}) {
  const [busyId, setBusyId] = useState(null)
  const [actionError, setActionError] = useState('')

  const goalById = new Map(goals.map((g) => [g.id, g]))
  const pausedGoals = goals.filter((g) => !g.active)

  const handleDelete = async (goalId) => {
    if (!goalId || busyId) return
    setBusyId(goalId)
    setActionError('')
    try {
      await deleteGoal(goalId)
      onChanged?.()
    } catch (err) {
      console.error(err)
      setActionError(err?.apiMessage || 'Unable to delete workout goal.')
    } finally {
      setBusyId(null)
    }
  }

  const handleToggleActive = async (goal) => {
    if (!goal?.id || busyId) return
    setBusyId(goal.id)
    setActionError('')
    try {
      await updateGoal(goal.id, {
        period: goal.period,
        metric: goal.metric,
        targetValue: goal.targetValue,
        activityType: goal.activityType || null,
        active: !goal.active,
      })
      onChanged?.()
    } catch (err) {
      console.error(err)
      setActionError(err?.apiMessage || 'Unable to update workout goal status.')
    } finally {
      setBusyId(null)
    }
  }

  return (
    <SectionCard accent>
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
        Active Targets
      </Typography>
      <Typography component="h2" variant="h5" sx={{ mb: 2.5 }}>
        Goal Progress
      </Typography>

      {actionError && (
        <Alert severity="error" role="alert" sx={{ mb: 2 }}>
          {actionError}
        </Alert>
      )}

      {loading && (
        <Grid container spacing={2}>
          {[0, 1].map((idx) => (
            <Grid key={idx} size={{ xs: 12, md: 6 }}>
              <Skeleton variant="rounded" height={152} />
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
          Unable to load workout goals.
        </Alert>
      )}

      {!loading && !error && progress.length === 0 && pausedGoals.length === 0 && (
        <Box
          sx={{
            p: 3,
            borderRadius: '6px',
            border: '1px dashed',
            borderColor: 'divider',
            textAlign: 'center',
          }}
        >
          <Typography variant="body2" color="text.secondary">
            No workout goals set yet. Create a weekly or monthly target to track
            your consistency automatically.
          </Typography>
        </Box>
      )}

      {!loading && !error && progress.length > 0 && (
        <Grid container spacing={2}>
          {progress.map((item) => {
            const metricMeta = formatGoalMetric(item.metric)
            const pct = clampProgressPercent(item.progressPercent)
            const fullGoal = goalById.get(item.goalId)
            const discipline = item.activityType
              ? formatActivityType(item.activityType)
              : 'All activities'

            return (
              <Grid key={item.goalId} size={{ xs: 12, md: 6 }}>
                <Box
                  sx={{
                    p: 2.25,
                    height: '100%',
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'space-between',
                    gap: 1.75,
                    borderRadius: '8px',
                    bgcolor: '#1B1E24',
                    border: '1px solid',
                    borderColor: item.achieved
                      ? 'rgba(52, 199, 123, 0.36)'
                      : 'divider',
                  }}
                >
                  <Box>
                    <Box
                      sx={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        gap: 1,
                        mb: 1,
                      }}
                    >
                      <Stack direction="row" spacing={0.75} alignItems="center">
                        <Chip
                          label={formatGoalPeriod(item.period)}
                          size="small"
                          sx={{
                            height: 22,
                            borderRadius: '6px',
                            fontSize: '0.7rem',
                            fontWeight: 700,
                            textTransform: 'uppercase',
                            bgcolor: 'rgba(224, 36, 56, 0.12)',
                            color: 'primary.light',
                            border: '1px solid rgba(224, 36, 56, 0.32)',
                          }}
                        />
                        <Typography
                          variant="caption"
                          sx={{ color: 'text.secondary', fontWeight: 600 }}
                        >
                          {discipline}
                        </Typography>
                      </Stack>

                      {item.achieved ? (
                        <Chip
                          label="Achieved"
                          size="small"
                          sx={{
                            height: 22,
                            borderRadius: '6px',
                            fontSize: '0.7rem',
                            fontWeight: 700,
                            textTransform: 'uppercase',
                            bgcolor: 'rgba(52, 199, 123, 0.14)',
                            color: 'success.main',
                            border: '1px solid rgba(52, 199, 123, 0.35)',
                          }}
                        />
                      ) : (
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
                      )}
                    </Box>

                    <Box
                      sx={{
                        display: 'flex',
                        alignItems: 'baseline',
                        justifyContent: 'space-between',
                        gap: 1,
                        mb: 1,
                      }}
                    >
                      <Box>
                        <Typography
                          component="span"
                          sx={{
                            fontFamily: DISPLAY_FONT,
                            fontSize: '1.75rem',
                            fontWeight: 800,
                            lineHeight: 1,
                            fontVariantNumeric: 'tabular-nums',
                            color: 'text.primary',
                          }}
                        >
                          {Number(item.currentValue).toLocaleString()}
                        </Typography>
                        <Typography
                          component="span"
                          sx={{
                            ml: 0.75,
                            fontSize: '0.82rem',
                            color: 'text.secondary',
                            fontVariantNumeric: 'tabular-nums',
                          }}
                        >
                          / {Number(item.targetValue).toLocaleString()}{' '}
                          {metricMeta.unit}
                        </Typography>
                      </Box>

                      <Typography
                        variant="caption"
                        sx={{
                          color: 'text.muted',
                          fontVariantNumeric: 'tabular-nums',
                        }}
                      >
                        {item.achieved
                          ? 'Target met'
                          : `${Number(item.remainingValue).toLocaleString()} left`}
                      </Typography>
                    </Box>

                    <LinearProgress
                      variant="determinate"
                      value={pct}
                      color={item.achieved ? 'success' : 'primary'}
                      sx={{
                        height: 8,
                        borderRadius: '4px',
                        bgcolor: 'rgba(255, 255, 255, 0.06)',
                      }}
                    />
                  </Box>

                  <Box
                    sx={{
                      display: 'flex',
                      flexWrap: 'wrap',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      gap: 1,
                      pt: 0.5,
                    }}
                  >
                    <Typography
                      variant="caption"
                      sx={{
                        color: 'text.muted',
                        fontVariantNumeric: 'tabular-nums',
                      }}
                    >
                      {item.periodStart} → {item.periodEnd}
                    </Typography>

                    <Stack direction="row" spacing={0.75}>
                      {fullGoal && (
                        <>
                          <Button
                            size="small"
                            color="inherit"
                            disabled={Boolean(busyId)}
                            onClick={() => onEdit?.(fullGoal)}
                            sx={{
                              minWidth: 'auto',
                              px: 1,
                              fontSize: '0.75rem',
                              color: 'text.secondary',
                            }}
                          >
                            Edit
                          </Button>
                          <Button
                            size="small"
                            color="inherit"
                            disabled={Boolean(busyId)}
                            onClick={() => handleToggleActive(fullGoal)}
                            sx={{
                              minWidth: 'auto',
                              px: 1,
                              fontSize: '0.75rem',
                              color: 'text.secondary',
                            }}
                          >
                            Pause
                          </Button>
                        </>
                      )}
                      <Button
                        size="small"
                        color="error"
                        disabled={Boolean(busyId)}
                        onClick={() => handleDelete(item.goalId)}
                        sx={{ minWidth: 'auto', px: 1, fontSize: '0.75rem' }}
                      >
                        {busyId === item.goalId ? 'Removing...' : 'Delete'}
                      </Button>
                    </Stack>
                  </Box>
                </Box>
              </Grid>
            )
          })}
        </Grid>
      )}

      {!loading && !error && pausedGoals.length > 0 && (
        <Box sx={{ mt: 3 }}>
          <Typography
            sx={{
              fontSize: '0.72rem',
              fontWeight: 700,
              letterSpacing: '0.08em',
              textTransform: 'uppercase',
              color: 'text.muted',
              mb: 1.25,
            }}
          >
            Paused Goals ({pausedGoals.length})
          </Typography>
          <Stack spacing={1}>
            {pausedGoals.map((goal) => {
              const metricMeta = formatGoalMetric(goal.metric)
              return (
                <Box
                  key={goal.id}
                  sx={{
                    px: 2,
                    py: 1.25,
                    borderRadius: '6px',
                    border: '1px solid',
                    borderColor: 'divider',
                    display: 'flex',
                    flexWrap: 'wrap',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: 1,
                  }}
                >
                  <Typography variant="body2" color="text.secondary">
                    {formatGoalPeriod(goal.period)} ·{' '}
                    {Number(goal.targetValue).toLocaleString()} {metricMeta.unit}{' '}
                    (
                    {goal.activityType
                      ? formatActivityType(goal.activityType)
                      : 'All activities'}
                    )
                  </Typography>
                  <Stack direction="row" spacing={1}>
                    <Button
                      size="small"
                      color="inherit"
                      disabled={Boolean(busyId)}
                      onClick={() => onEdit?.(goal)}
                      sx={{ fontSize: '0.75rem', py: 0.25, color: 'text.secondary' }}
                    >
                      Edit
                    </Button>
                    <Button
                      size="small"
                      variant="outlined"
                      disabled={Boolean(busyId)}
                      onClick={() => handleToggleActive(goal)}
                      sx={{ fontSize: '0.75rem', py: 0.25 }}
                    >
                      Resume
                    </Button>
                    <Button
                      size="small"
                      color="error"
                      disabled={Boolean(busyId)}
                      onClick={() => handleDelete(goal.id)}
                      sx={{ fontSize: '0.75rem', py: 0.25 }}
                    >
                      Delete
                    </Button>
                  </Stack>
                </Box>
              )
            })}
          </Stack>
        </Box>
      )}
    </SectionCard>
  )
}
