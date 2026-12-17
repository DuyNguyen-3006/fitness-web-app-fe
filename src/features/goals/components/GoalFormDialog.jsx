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
  FormControlLabel,
  InputLabel,
  MenuItem,
  Select,
  Switch,
  TextField,
} from '@mui/material'

import { ACTIVITY_TYPES } from '@/features/activities/activityTypes.js'
import {
  GOAL_METRIC_OPTIONS,
  GOAL_PERIOD_OPTIONS,
  buildGoalPayload,
  validateGoalForm,
} from '@/features/goals/goalUtils.js'
import { createGoal, updateGoal } from '@/shared/api/apiConfig.js'

function createInitialGoalForm(goal) {
  return {
    period: goal?.period || 'WEEKLY',
    metric: goal?.metric || 'SESSIONS',
    targetValue: goal?.targetValue != null ? String(goal.targetValue) : '4',
    activityType: goal?.activityType || '',
    active: goal ? goal.active !== false : true,
  }
}

function GoalFormInner({ goal, onClose, onSaved, onBusyChange }) {
  const [form, setForm] = useState(() => createInitialGoalForm(goal))
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  const handleField = (field) => (event) => {
    setForm((prev) => ({ ...prev, [field]: event.target.value }))
    setError('')
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    const validationError = validateGoalForm(form)
    if (validationError) {
      setError(validationError)
      return
    }

    setSaving(true)
    onBusyChange?.(true)
    setError('')
    try {
      const payload = buildGoalPayload(form)
      if (goal?.id) {
        await updateGoal(goal.id, payload)
      } else {
        await createGoal(payload)
      }
      onBusyChange?.(false)
      onSaved?.()
      onClose()
    } catch (err) {
      console.error(err)
      setError(err?.apiMessage || 'Unable to save workout goal. Please try again.')
      setSaving(false)
      onBusyChange?.(false)
    }
  }

  return (
    <Box component="form" onSubmit={handleSubmit} noValidate>
      <DialogTitle sx={{ fontWeight: 700, pb: 1 }}>
        {goal ? 'Edit workout goal' : 'Create workout goal'}
      </DialogTitle>
      <DialogContent>
        <Box sx={{ display: 'grid', gap: 2, pt: 1 }}>
          <FormControl fullWidth required>
            <InputLabel id="goal-period-label">Period</InputLabel>
            <Select
              labelId="goal-period-label"
              label="Period"
              value={form.period}
              onChange={handleField('period')}
            >
              {GOAL_PERIOD_OPTIONS.map((option) => (
                <MenuItem key={option.value} value={option.value}>
                  {option.label}
                </MenuItem>
              ))}
            </Select>
          </FormControl>

          <FormControl fullWidth required>
            <InputLabel id="goal-metric-label">Metric</InputLabel>
            <Select
              labelId="goal-metric-label"
              label="Metric"
              value={form.metric}
              onChange={handleField('metric')}
            >
              {GOAL_METRIC_OPTIONS.map((option) => (
                <MenuItem key={option.value} value={option.value}>
                  {option.label} ({option.unit})
                </MenuItem>
              ))}
            </Select>
          </FormControl>

          <TextField
            fullWidth
            required
            label="Target value"
            type="number"
            value={form.targetValue}
            onChange={handleField('targetValue')}
            slotProps={{ htmlInput: { min: 1, max: 1000000, step: 1 } }}
          />

          <FormControl fullWidth>
            <InputLabel id="goal-activity-type-label">
              Discipline (optional)
            </InputLabel>
            <Select
              labelId="goal-activity-type-label"
              label="Discipline (optional)"
              value={form.activityType}
              onChange={handleField('activityType')}
            >
              <MenuItem value="">All activities</MenuItem>
              {ACTIVITY_TYPES.map((option) => (
                <MenuItem key={option.value} value={option.value}>
                  {option.label}
                </MenuItem>
              ))}
            </Select>
          </FormControl>

          {goal && (
            <FormControlLabel
              control={
                <Switch
                  checked={form.active}
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, active: e.target.checked }))
                  }
                  color="primary"
                />
              }
              label="Goal is active"
            />
          )}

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
          {saving ? 'Saving...' : goal ? 'Save changes' : 'Create goal'}
        </Button>
      </DialogActions>
    </Box>
  )
}

export default function GoalFormDialog({ open, goal, onClose, onSaved }) {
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
      {open && (
        <GoalFormInner
          key={goal ? `${goal.id}:${goal.updatedAt || ''}` : 'new-goal'}
          goal={goal}
          onClose={onClose}
          onSaved={onSaved}
          onBusyChange={setBusy}
        />
      )}
    </Dialog>
  )
}
