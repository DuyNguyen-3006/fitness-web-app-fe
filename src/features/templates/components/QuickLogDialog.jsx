import { useState } from 'react'
import {
  Alert,
  Box,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  TextField,
  Typography,
} from '@mui/material'

import { formatActivityType } from '@/features/activities/activityTypes.js'
import {
  buildQuickLogPayload,
  validateQuickLogForm,
} from '@/features/templates/templateUtils.js'
import { startTemplateLog } from '@/shared/api/apiConfig.js'

function QuickLogInner({ template, onClose, onLogged, onBusyChange }) {
  const [form, setForm] = useState({
    duration:
      template.defaultDuration != null ? String(template.defaultDuration) : '',
    caloriesBurned:
      template.estimatedCalories != null ? String(template.estimatedCalories) : '',
  })
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')

  const handleSubmit = async (event) => {
    event.preventDefault()
    const validationError = validateQuickLogForm(form)
    if (validationError) {
      setError(validationError)
      return
    }

    setSubmitting(true)
    onBusyChange?.(true)
    setError('')
    try {
      const payload = buildQuickLogPayload(form)
      const response = await startTemplateLog(template.id, payload)
      onBusyChange?.(false)
      onLogged?.(response.data, template)
      onClose()
    } catch (err) {
      console.error(err)
      setError(
        err?.apiMessage || 'Unable to log workout from template. Please try again.',
      )
      setSubmitting(false)
      onBusyChange?.(false)
    }
  }

  return (
    <Box component="form" onSubmit={handleSubmit} noValidate>
      <DialogTitle sx={{ fontWeight: 700, pb: 0.5 }}>
        Quick log: {template.name}
      </DialogTitle>
      <DialogContent>
        <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
          {formatActivityType(template.type)} · Confirm or tweak the session
          metrics below to log immediately.
        </Typography>

        <Box sx={{ display: 'grid', gap: 2 }}>
          <TextField
            fullWidth
            label="Duration (minutes)"
            type="number"
            value={form.duration}
            onChange={(e) => {
              setForm((prev) => ({ ...prev, duration: e.target.value }))
              setError('')
            }}
            slotProps={{ htmlInput: { min: 1, max: 1440, step: 1 } }}
          />

          <TextField
            fullWidth
            label="Calories burned"
            type="number"
            value={form.caloriesBurned}
            onChange={(e) => {
              setForm((prev) => ({ ...prev, caloriesBurned: e.target.value }))
              setError('')
            }}
            slotProps={{ htmlInput: { min: 0, max: 20000, step: 1 } }}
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
          disabled={submitting}
        >
          Cancel
        </Button>
        <Button type="submit" variant="contained" disabled={submitting}>
          {submitting ? 'Logging...' : 'Log workout now'}
        </Button>
      </DialogActions>
    </Box>
  )
}

export default function QuickLogDialog({ template, onClose, onLogged }) {
  const [busy, setBusy] = useState(false)

  const handleClose = () => {
    if (!busy) {
      onClose()
    }
  }

  return (
    <Dialog
      open={Boolean(template)}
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
      {template && (
        <QuickLogInner
          key={template.id}
          template={template}
          onClose={onClose}
          onLogged={onLogged}
          onBusyChange={setBusy}
        />
      )}
    </Dialog>
  )
}
