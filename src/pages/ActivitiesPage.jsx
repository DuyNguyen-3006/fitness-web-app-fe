import { useState } from 'react'
import { Box, Chip, Grid, Stack, Typography } from '@mui/material'
import ActivityForm from '@/features/activities/components/ActivityForm.jsx'
import ActivityList from '@/features/activities/components/ActivityList.jsx'
import { useActivities } from '@/features/activities/hooks/useActivities.js'
import MetricTile from '@/shared/ui/MetricTile.jsx'
import PageHeader from '@/shared/ui/PageHeader.jsx'
import SectionCard from '@/shared/ui/SectionCard.jsx'

export default function ActivitiesPage() {
  const [refreshKey, setRefreshKey] = useState(0)
  const { activities, pagination, loading, error } = useActivities(refreshKey)

  const totalSessions = pagination.totalElements || activities.length
  const totalMinutes = activities.reduce(
    (sum, item) => sum + (Number(item.duration) || 0),
    0,
  )
  const totalCalories = activities.reduce(
    (sum, item) => sum + (Number(item.caloriesBurned) || 0),
    0,
  )

  return (
    <Stack spacing={3}>
      <PageHeader
        title="Training log"
        subtitle="Record workouts and track cumulative volume."
      />

      <Grid container spacing={2}>
        <Grid size={{ xs: 12, sm: 4 }}>
          <MetricTile
            label="Sessions"
            value={totalSessions}
            unit="TOTAL"
            accent
            loading={loading}
          />
        </Grid>
        <Grid size={{ xs: 12, sm: 4 }}>
          <MetricTile
            label="Total duration"
            value={totalMinutes}
            unit="MIN"
            loading={loading}
          />
        </Grid>
        <Grid size={{ xs: 12, sm: 4 }}>
          <MetricTile
            label="Energy burned"
            value={totalCalories}
            unit="KCAL"
            loading={loading}
          />
        </Grid>
      </Grid>

      <Grid container spacing={3} alignItems="flex-start">
        <Grid
          size={{ xs: 12, md: 4 }}
          sx={{ position: { md: 'sticky' }, top: { md: 88 } }}
        >
          <SectionCard accent>
            <Typography component="h2" variant="h6" sx={{ fontWeight: 700 }}>
              Log workout
            </Typography>
            <ActivityForm
              onActivityAdded={() => setRefreshKey((k) => k + 1)}
            />
          </SectionCard>
        </Grid>

        <Grid size={{ xs: 12, md: 8 }}>
          <Box component="section">
            <Box
              sx={{
                display: 'flex',
                alignItems: 'center',
                gap: 1.25,
                mb: 2,
              }}
            >
              <Typography component="h2" variant="h5" sx={{ fontWeight: 700 }}>
                Recent sessions
              </Typography>
              {!loading && !error && (
                <Chip
                  label={totalSessions}
                  size="small"
                  sx={{
                    height: 22,
                    fontWeight: 700,
                    fontVariantNumeric: 'tabular-nums',
                    bgcolor: 'rgba(224, 36, 56, 0.12)',
                    color: 'primary.light',
                    border: '1px solid rgba(224, 36, 56, 0.32)',
                  }}
                />
              )}
            </Box>
            <ActivityList
              activities={activities}
              loading={loading}
              error={error}
            />
          </Box>
        </Grid>
      </Grid>
    </Stack>
  )
}
