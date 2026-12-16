import { useState } from 'react'
import {
  Alert,
  Box,
  Button,
  FormControl,
  InputLabel,
  MenuItem,
  Select,
  TextField,
} from '@mui/material'
import { ACTIVITY_TYPES } from '@/features/activities/activityTypes.js'
import { addActivity } from '@/shared/api/apiConfig.js'

const initialActivity = {
  type: 'RUNNING',
  duration: '',
  caloriesBurned: '',
  additionalMetrics: {},
}

const ActivityForm = ({ onActivityAdded }) => {
  const [activity, setActivity] = useState(initialActivity)
  const [submitting, setSubmitting] = useState(false)
  const [submitError, setSubmitError] = useState('')

  const handleSubmit = async (e) => {
    e.preventDefault()
    setSubmitting(true)
    setSubmitError('')

    try {
      await addActivity({
        ...activity,
        duration: Number(activity.duration),
        caloriesBurned: Number(activity.caloriesBurned),
      })
      setActivity(initialActivity)
      onActivityAdded?.()
    } catch (error) {
      console.error(error)
      setSubmitError(
        error?.apiMessage || 'Unable to save activity. Please try again.',
      )
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <Box
      component="form"
      onSubmit={handleSubmit}
      sx={{ display: 'grid', gap: 2, mt: 2.5 }}
    >
      <FormControl fullWidth required>
        <InputLabel id="activity-type-label">Activity Type</InputLabel>
        <Select
          labelId="activity-type-label"
          label="Activity Type"
          value={activity.type}
          onChange={(e) => setActivity({ ...activity, type: e.target.value })}
        >
          {ACTIVITY_TYPES.map((option) => (
            <MenuItem key={option.value} value={option.value}>
              {option.label}
            </MenuItem>
          ))}
        </Select>
      </FormControl>

      <TextField
        fullWidth
        required
        label="Duration (minutes)"
        type="number"
        value={activity.duration}
        onChange={(e) => setActivity({ ...activity, duration: e.target.value })}
        slotProps={{ htmlInput: { min: 1 } }}
      />

      <TextField
        fullWidth
        required
        label="Calories burned"
        type="number"
        value={activity.caloriesBurned}
        onChange={(e) =>
          setActivity({ ...activity, caloriesBurned: e.target.value })
        }
        slotProps={{ htmlInput: { min: 0 } }}
      />

      {submitError && (
        <Alert severity="error" role="alert">
          {submitError}
        </Alert>
      )}

      <Button
        type="submit"
        variant="contained"
        size="large"
        fullWidth
        disabled={submitting}
      >
        {submitting ? 'Saving...' : 'Add workout'}
      </Button>
    </Box>
  )
}

export default ActivityForm
