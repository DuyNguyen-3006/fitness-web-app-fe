import { useState } from 'react'
import {
  Alert,
  Box,
  Button,
  FormControl,
  Grid,
  InputLabel,
  MenuItem,
  Select,
  Stack,
  TextField,
  Typography,
} from '@mui/material'

import { formatIsoLocalDate } from '@/features/dashboard/dashboardUtils.js'
import {
  FITNESS_LEVEL_OPTIONS,
  GENDER_OPTIONS,
  PRIMARY_GOAL_OPTIONS,
  buildFitnessProfilePayload,
  validateFitnessProfileForm,
} from '@/features/profile/profileUtils.js'
import { upsertMyFitnessProfile } from '@/shared/api/apiConfig.js'
import SectionCard from '@/shared/ui/SectionCard.jsx'

function createInitialState(profile) {
  return {
    heightCm: profile?.heightCm != null ? String(profile.heightCm) : '',
    weightKg: profile?.weightKg != null ? String(profile.weightKg) : '',
    targetWeightKg:
      profile?.targetWeightKg != null ? String(profile.targetWeightKg) : '',
    dateOfBirth: profile?.dateOfBirth || '',
    gender: profile?.gender || 'MALE',
    fitnessLevel: profile?.fitnessLevel || 'MODERATE',
    primaryGoal: profile?.primaryGoal || 'GENERAL_FITNESS',
    weeklyAvailabilityDays:
      profile?.weeklyAvailabilityDays != null
        ? String(profile.weeklyAvailabilityDays)
        : '4',
  }
}

function FitnessProfileFormInner({ profile, savedBanner, onClearBanner, onSaved }) {
  const [form, setForm] = useState(() => createInitialState(profile))
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  const handleFieldChange = (field) => (event) => {
    setForm((prev) => ({ ...prev, [field]: event.target.value }))
    setError('')
    onClearBanner?.()
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    const todayIso = formatIsoLocalDate(new Date())
    const validationError = validateFitnessProfileForm(form, todayIso)
    if (validationError) {
      setError(validationError)
      return
    }

    setSaving(true)
    setError('')
    onClearBanner?.()
    try {
      const response = await upsertMyFitnessProfile(
        buildFitnessProfilePayload(form),
      )
      onSaved?.(response.data)
    } catch (err) {
      console.error(err)
      setError(
        err?.apiMessage || 'Unable to save fitness profile. Please try again.',
      )
    } finally {
      setSaving(false)
    }
  }

  return (
    <Box component="form" onSubmit={handleSubmit} noValidate>
      <Stack spacing={2.5}>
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
            Biometrics &amp; Goals
          </Typography>
          <Typography component="h2" variant="h5">
            {profile ? 'Edit Fitness Profile' : 'Complete Your Fitness Profile'}
          </Typography>
        </Box>

        <Grid container spacing={2}>
          <Grid size={{ xs: 12, sm: 4 }}>
            <TextField
              fullWidth
              required
              label="Height (cm)"
              type="number"
              value={form.heightCm}
              onChange={handleFieldChange('heightCm')}
              slotProps={{ htmlInput: { min: 50, max: 300, step: 0.1 } }}
            />
          </Grid>

          <Grid size={{ xs: 12, sm: 4 }}>
            <TextField
              fullWidth
              required
              label="Current weight (kg)"
              type="number"
              value={form.weightKg}
              onChange={handleFieldChange('weightKg')}
              slotProps={{ htmlInput: { min: 20, max: 500, step: 0.1 } }}
            />
          </Grid>

          <Grid size={{ xs: 12, sm: 4 }}>
            <TextField
              fullWidth
              label="Target weight (kg)"
              type="number"
              value={form.targetWeightKg}
              onChange={handleFieldChange('targetWeightKg')}
              slotProps={{ htmlInput: { min: 20, max: 500, step: 0.1 } }}
            />
          </Grid>

          <Grid size={{ xs: 12, sm: 6 }}>
            <TextField
              fullWidth
              required
              label="Date of birth"
              type="date"
              value={form.dateOfBirth}
              onChange={handleFieldChange('dateOfBirth')}
              slotProps={{ inputLabel: { shrink: true } }}
            />
          </Grid>

          <Grid size={{ xs: 12, sm: 6 }}>
            <FormControl fullWidth required>
              <InputLabel id="profile-gender-label">Gender</InputLabel>
              <Select
                labelId="profile-gender-label"
                label="Gender"
                value={form.gender}
                onChange={handleFieldChange('gender')}
              >
                {GENDER_OPTIONS.map((option) => (
                  <MenuItem key={option.value} value={option.value}>
                    {option.label}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
          </Grid>

          <Grid size={{ xs: 12, sm: 6 }}>
            <FormControl fullWidth required>
              <InputLabel id="profile-level-label">Activity level</InputLabel>
              <Select
                labelId="profile-level-label"
                label="Activity level"
                value={form.fitnessLevel}
                onChange={handleFieldChange('fitnessLevel')}
              >
                {FITNESS_LEVEL_OPTIONS.map((option) => (
                  <MenuItem key={option.value} value={option.value}>
                    {option.label}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
          </Grid>

          <Grid size={{ xs: 12, sm: 6 }}>
            <FormControl fullWidth required>
              <InputLabel id="profile-goal-label">Primary goal</InputLabel>
              <Select
                labelId="profile-goal-label"
                label="Primary goal"
                value={form.primaryGoal}
                onChange={handleFieldChange('primaryGoal')}
              >
                {PRIMARY_GOAL_OPTIONS.map((option) => (
                  <MenuItem key={option.value} value={option.value}>
                    {option.label}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
          </Grid>

          <Grid size={{ xs: 12, sm: 6 }}>
            <TextField
              fullWidth
              required
              label="Weekly workout days (1–7)"
              type="number"
              value={form.weeklyAvailabilityDays}
              onChange={handleFieldChange('weeklyAvailabilityDays')}
              slotProps={{ htmlInput: { min: 1, max: 7, step: 1 } }}
            />
          </Grid>
        </Grid>

        {error && (
          <Alert severity="error" role="alert">
            {error}
          </Alert>
        )}

        {savedBanner && (
          <Alert severity="success" role="status">
            {savedBanner}
          </Alert>
        )}

        <Box sx={{ display: 'flex', justifyContent: 'flex-end' }}>
          <Button
            type="submit"
            variant="contained"
            size="large"
            disabled={saving}
            sx={{ px: 3 }}
          >
            {saving
              ? 'Saving...'
              : profile
                ? 'Save profile'
                : 'Calculate & save profile'}
          </Button>
        </Box>
      </Stack>
    </Box>
  )
}

export default function FitnessProfileForm({ profile, onSaved }) {
  const [savedBanner, setSavedBanner] = useState('')
  const formKey = profile ? `${profile.id}:${profile.updatedAt || ''}` : 'new'
  return (
    <SectionCard accent>
      <FitnessProfileFormInner
        key={formKey}
        profile={profile}
        savedBanner={savedBanner}
        onClearBanner={() => setSavedBanner('')}
        onSaved={(saved) => {
          setSavedBanner(
            'Fitness profile updated and daily calorie targets recalculated.',
          )
          onSaved?.(saved)
        }}
      />
    </SectionCard>
  )
}
