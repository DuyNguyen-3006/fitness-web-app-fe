import { useState } from 'react'
import { Button, Grid, Stack } from '@mui/material'

import BadgeGallery from '@/features/goals/components/BadgeGallery.jsx'
import GoalFormDialog from '@/features/goals/components/GoalFormDialog.jsx'
import GoalProgressList from '@/features/goals/components/GoalProgressList.jsx'
import { useGoalsAndAchievements } from '@/features/goals/hooks/useGoalsAndAchievements.js'
import MetricTile from '@/shared/ui/MetricTile.jsx'
import PageHeader from '@/shared/ui/PageHeader.jsx'

export default function GoalsPage() {
  const {
    timezone,
    goals,
    progress,
    goalsError,
    goalsLoading,
    achievements,
    achievementsError,
    achievementsLoading,
    refreshGoals,
    refreshAchievements,
  } = useGoalsAndAchievements()

  const [dialogOpen, setDialogOpen] = useState(false)
  const [editingGoal, setEditingGoal] = useState(null)

  const achievedCount = progress.filter((item) => item.achieved).length

  return (
    <Stack spacing={3}>
      <PageHeader
        title="Goals & achievements"
        subtitle={`Weekly & monthly training targets with automatic milestone badges (${timezone}).`}
        action={
          <Button
            variant="contained"
            size="small"
            onClick={() => {
              setEditingGoal(null)
              setDialogOpen(true)
            }}
            sx={{ py: 0.85, px: 2 }}
          >
            New goal
          </Button>
        }
      />

      <Grid container spacing={2}>
        <Grid size={{ xs: 12, sm: 4 }}>
          <MetricTile
            label="Active goals"
            value={goalsError ? '—' : progress.length}
            unit="TRACKING"
            accent
            loading={goalsLoading}
          />
        </Grid>
        <Grid size={{ xs: 12, sm: 4 }}>
          <MetricTile
            label="Achieved this period"
            value={goalsError ? '—' : achievedCount}
            unit="TARGETS"
            loading={goalsLoading}
          />
        </Grid>
        <Grid size={{ xs: 12, sm: 4 }}>
          <MetricTile
            label="Badges unlocked"
            value={
              achievementsError
                ? '—'
                : `${achievements?.unlockedCount ?? 0}/${achievements?.totalBadges ?? 10}`
            }
            unit="MILESTONES"
            loading={achievementsLoading}
          />
        </Grid>
      </Grid>

      <GoalProgressList
        goals={goals}
        progress={progress}
        loading={goalsLoading}
        error={goalsError}
        onEdit={(goal) => {
          setEditingGoal(goal)
          setDialogOpen(true)
        }}
        onChanged={refreshGoals}
        onRetry={refreshGoals}
      />

      <BadgeGallery
        achievements={achievements}
        loading={achievementsLoading}
        error={achievementsError}
        onRetry={refreshAchievements}
      />

      <GoalFormDialog
        open={dialogOpen}
        goal={editingGoal}
        onClose={() => {
          setDialogOpen(false)
          setEditingGoal(null)
        }}
        onSaved={refreshGoals}
      />
    </Stack>
  )
}
