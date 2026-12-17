import { Alert, Box, Button, Chip, Grid, Skeleton, Stack, Typography } from '@mui/material'

import BodyMetricsSection from '@/features/profile/components/BodyMetricsSection.jsx'
import FitnessProfileForm from '@/features/profile/components/FitnessProfileForm.jsx'
import WeightProgressChart from '@/features/profile/components/WeightProgressChart.jsx'
import { useFitnessProfile } from '@/features/profile/hooks/useFitnessProfile.js'
import {
  formatBmiCategory,
  formatPrimaryGoal,
  getBmiCategoryColor,
} from '@/features/profile/profileUtils.js'
import MetricTile from '@/shared/ui/MetricTile.jsx'
import PageHeader from '@/shared/ui/PageHeader.jsx'
import SectionCard from '@/shared/ui/SectionCard.jsx'

export default function ProfilePage() {
  const {
    profile,
    profileNotSet,
    profileError,
    profileLoading,
    logs,
    logsError,
    logsLoading,
    updateProfileLocal,
    retryProfile,
    refreshLogs,
  } = useFitnessProfile()

  return (
    <Stack spacing={3}>
      <PageHeader
        title="Fitness profile"
        subtitle="Manage your biometrics, daily energy targets, and body composition history."
        action={
          !profileLoading && profile ? (
            <Chip
              label={`Goal: ${formatPrimaryGoal(profile.primaryGoal)}`}
              size="small"
              sx={{
                borderRadius: '6px',
                fontWeight: 700,
                bgcolor: 'rgba(224, 36, 56, 0.12)',
                color: 'primary.light',
                border: '1px solid rgba(224, 36, 56, 0.36)',
              }}
            />
          ) : null
        }
      />

      {profileError && (
        <Alert
          severity="error"
          action={
            <Button color="inherit" size="small" onClick={retryProfile}>
              Retry
            </Button>
          }
        >
          Unable to load your fitness profile.
        </Alert>
      )}

      {!profileLoading && profileNotSet && (
        <Alert severity="info">
          Complete your fitness profile below to unlock BMI, BMR, TDEE, and
          personalized daily calorie targets.
        </Alert>
      )}

      {(profileLoading || profile) && (
        <Stack spacing={1.5}>
          <Grid container spacing={2}>
            <Grid size={{ xs: 12, sm: 6, md: 3 }}>
              <MetricTile
                label="BMI"
                value={profile?.bmi != null ? Number(profile.bmi).toFixed(1) : '—'}
                unit={formatBmiCategory(profile?.bmiCategory)}
                loading={profileLoading}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6, md: 3 }}>
              <MetricTile
                label="BMR"
                value={
                  profile?.bmr != null
                    ? Math.round(Number(profile.bmr)).toLocaleString()
                    : '—'
                }
                unit="KCAL/DAY"
                loading={profileLoading}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6, md: 3 }}>
              <MetricTile
                label="TDEE"
                value={
                  profile?.tdee != null
                    ? Math.round(Number(profile.tdee)).toLocaleString()
                    : '—'
                }
                unit="KCAL/DAY"
                loading={profileLoading}
              />
            </Grid>
            <Grid size={{ xs: 12, sm: 6, md: 3 }}>
              <MetricTile
                label="Daily target"
                value={
                  profile?.recommendedDailyCalories != null
                    ? Math.round(
                        Number(profile.recommendedDailyCalories),
                      ).toLocaleString()
                    : '—'
                }
                unit="KCAL/DAY"
                accent
                loading={profileLoading}
              />
            </Grid>
          </Grid>

          {!profileLoading && profile && (
            <Box
              sx={{
                display: 'flex',
                flexWrap: 'wrap',
                alignItems: 'center',
                gap: 1.5,
              }}
            >
              {profile.bmiCategory && (
                <Typography
                  variant="caption"
                  sx={{
                    fontWeight: 700,
                    color: getBmiCategoryColor(profile.bmiCategory),
                  }}
                >
                  BMI status: {formatBmiCategory(profile.bmiCategory)}
                </Typography>
              )}
              <Typography
                variant="caption"
                sx={{ color: 'text.secondary', fontVariantNumeric: 'tabular-nums' }}
              >
                Age: {profile.age} · {profile.heightCm} cm ·{' '}
                {profile.weeklyAvailabilityDays} days/week
              </Typography>
            </Box>
          )}
        </Stack>
      )}

      <Grid container spacing={3} alignItems="stretch">
        <Grid size={{ xs: 12, lg: 6 }}>
          {profileLoading ? (
            <Skeleton variant="rounded" height={380} />
          ) : profileError ? (
            <SectionCard accent sx={{ height: '100%' }}>
              <Stack spacing={2}>
                <Typography component="h2" variant="h5">
                  Profile Unavailable
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  We couldn&apos;t load your existing fitness profile. Retry before
                  editing so your saved biometrics are not overwritten.
                </Typography>
                <Box>
                  <Button variant="outlined" onClick={retryProfile}>
                    Retry loading profile
                  </Button>
                </Box>
              </Stack>
            </SectionCard>
          ) : (
            <FitnessProfileForm
              profile={profile}
              onSaved={(saved) => {
                const heightChanged =
                  !profile || profile.heightCm !== saved?.heightCm
                updateProfileLocal(saved)
                if (heightChanged) {
                  refreshLogs()
                }
              }}
            />
          )}
        </Grid>

        <Grid size={{ xs: 12, lg: 6 }}>
          <WeightProgressChart
            logs={logs}
            targetWeightKg={profile?.targetWeightKg ?? null}
            loading={logsLoading}
            error={logsError}
            onRetry={refreshLogs}
          />
        </Grid>
      </Grid>

      <BodyMetricsSection
        logs={logs}
        loading={logsLoading}
        error={logsError}
        onChanged={refreshLogs}
        onRetry={refreshLogs}
      />
    </Stack>
  )
}
