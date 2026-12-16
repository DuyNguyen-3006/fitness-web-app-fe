import { useState } from 'react'
import {
  Alert,
  Box,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  FormControl,
  InputLabel,
  MenuItem,
  Select,
  TextField,
} from '@mui/material'

import { ACTIVITY_TYPES } from '@/features/activities/activityTypes.js'
import {
  fromLocalDateTimeInput,
  toLocalDateTimeInput,
} from '@/features/activities/activityFilterUtils.js'
import { updateActivity } from '@/shared/api/apiConfig.js'

function EditActivityForm({ activity, onClose, onSaved, onBusyChange }) {
  const [type, setType] = useState(activity.type || 'RUNNING')
  const [duration, setDuration] = useState(
    activity.duration != null ? String(activity.duration) : '',
  )
  const [caloriesBurned, setCaloriesBurned] = useState(
    activity.caloriesBurned != null ? String(activity.caloriesBurned) : '',
  )
  const [startTime, setStartTime] = useState(
    toLocalDateTimeInput(activity.startTime || activity.createdAt),
  )
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  const handleSubmit = async (event) => {
    event.preventDefault()
    if (!duration.trim()) {
      setError('Duration is required.')
      return
    }
    if (!caloriesBurned.trim()) {
      setError('Calories burned is required.')
      return
    }
    const parsedDuration = Number(duration)
    const parsedCalories = Number(caloriesBurned)
    if (!Number.isFinite(parsedDuration) || parsedDuration < 1) {
      setError('Duration must be at least 1 minute.')
      return
    }
    if (!Number.isFinite(parsedCalories) || parsedCalories < 0) {
      setError('Calories burned must be 0 or greater.')
      return
    }

    setSaving(true)
    onBusyChange?.(true)
    setError('')

    try {
      const payload = {
        type,
        duration: Math.round(parsedDuration),
        caloriesBurned: Math.round(parsedCalories),
        startTime: fromLocalDateTimeInput(startTime) || activity.startTime || null,
        additionalMetrics: activity.additionalMetrics ?? {},
      }
      const response = await updateActivity(activity.id, payload)
      onBusyChange?.(false)
      onSaved?.(response.data)
      onClose()
    } catch (err) {
      console.error(err)
      setError(
        err?.apiMessage || 'Unable to update workout. Please try again.',
      )
      setSaving(false)
      onBusyChange?.(false)
    }
  }

  return (
    <Box component="form" onSubmit={handleSubmit} noValidate>
      <DialogTitle sx={{ fontWeight: 700, pb: 1 }}>Edit workout</DialogTitle>
      <DialogContent>
        <Box sx={{ display: 'grid', gap: 2, pt: 1 }}>
          <FormControl fullWidth required>
            <InputLabel id="edit-activity-type-label">Activity Type</InputLabel>
            <Select
              labelId="edit-activity-type-label"
              label="Activity Type"
              value={type}
              onChange={(e) => setType(e.target.value)}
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
            value={duration}
            onChange={(e) => setDuration(e.target.value)}
            slotProps={{ htmlInput: { min: 1 } }}
          />

          <TextField
            fullWidth
            required
            label="Calories burned"
            type="number"
            value={caloriesBurned}
            onChange={(e) => setCaloriesBurned(e.target.value)}
            slotProps={{ htmlInput: { min: 0 } }}
          />

          <TextField
            fullWidth
            label="Session start time"
            type="datetime-local"
            value={startTime}
            onChange={(e) => setStartTime(e.target.value)}
            slotProps={{ inputLabel: { shrink: true } }}
          />

          {error && (
            <Alert severity="error" role="alert">
              {error}
            </Alert>
          )}
        </Box>
      </DialogContent>
      <DialogActions sx={{ px: 3, pb: 2.5, gap: 1 }}>
        <Button
          onClick={onClose}
          variant="outlined"
          color="inherit"
          disabled={saving}
        >
          Cancel
        </Button>
        <Button type="submit" variant="contained" disabled={saving}>
          {saving ? 'Saving...' : 'Save changes'}
        </Button>
      </DialogActions>
    </Box>
  )
}

export default function EditActivityDialog({ activity, onClose, onSaved }) {
  const open = Boolean(activity)
  const [busy, setBusy] = useState(false)

  const handleClose = () => {
    if (!busy) {
      onClose()
    }
  }

  return (
    <Dialog
      open={open}
      onClose={handleClose}
      fullWidth
      maxWidth="xs"
      slotProps={{
        paper: {
          sx: {
            bgcolor: 'background.paper',
            border: '1px solid',
            borderColor: 'divider',
            borderTop: '2px solid',
            borderTopColor: 'primary.main',
            borderRadius: '8px',
          },
        },
      }}
    >
      {activity && (
        <EditActivityForm
          key={activity.id}
          activity={activity}
          onClose={onClose}
          onSaved={onSaved}
          onBusyChange={setBusy}
        />
      )}
    </Dialog>
  )
}
