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
  buildTemplatePayload,
  validateTemplateForm,
} from '@/features/templates/templateUtils.js'
import { createTemplate, updateTemplate } from '@/shared/api/apiConfig.js'

function createInitialTemplateForm(template) {
  return {
    name: template?.name || '',
    description: template?.description || '',
    type: template?.type || 'RUNNING',
    defaultDuration:
      template?.defaultDuration != null ? String(template.defaultDuration) : '30',
    estimatedCalories:
      template?.estimatedCalories != null
        ? String(template.estimatedCalories)
        : '300',
  }
}

function TemplateFormInner({ template, onClose, onSaved, onBusyChange }) {
  const [form, setForm] = useState(() => createInitialTemplateForm(template))
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  const handleField = (field) => (event) => {
    setForm((prev) => ({ ...prev, [field]: event.target.value }))
    setError('')
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    const validationError = validateTemplateForm(form)
    if (validationError) {
      setError(validationError)
      return
    }

    setSaving(true)
    onBusyChange?.(true)
    setError('')
    try {
      const payload = buildTemplatePayload(form, template?.defaultMetrics)
      if (template?.id) {
        await updateTemplate(template.id, payload)
      } else {
        await createTemplate(payload)
      }
      onBusyChange?.(false)
      onSaved?.()
      onClose()
    } catch (err) {
      console.error(err)
      setError(
        err?.apiMessage || 'Unable to save workout template. Please try again.',
      )
      setSaving(false)
      onBusyChange?.(false)
    }
  }

  return (
    <Box component="form" onSubmit={handleSubmit} noValidate>
      <DialogTitle sx={{ fontWeight: 700, pb: 1 }}>
        {template ? 'Edit template' : 'Create workout template'}
      </DialogTitle>
      <DialogContent>
        <Box sx={{ display: 'grid', gap: 2, pt: 1 }}>
          <TextField
            fullWidth
            required
            label="Template name"
            placeholder="e.g., 5K Tempo Run"
            value={form.name}
            onChange={handleField('name')}
            slotProps={{ htmlInput: { maxLength: 120 } }}
          />

          <FormControl fullWidth required>
            <InputLabel id="tpl-type-label">Activity type</InputLabel>
            <Select
              labelId="tpl-type-label"
              label="Activity type"
              value={form.type}
              onChange={handleField('type')}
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
            label="Default duration (minutes)"
            type="number"
            value={form.defaultDuration}
            onChange={handleField('defaultDuration')}
            slotProps={{ htmlInput: { min: 1, max: 1440, step: 1 } }}
          />

          <TextField
            fullWidth
            required
            label="Estimated calories"
            type="number"
            value={form.estimatedCalories}
            onChange={handleField('estimatedCalories')}
            slotProps={{ htmlInput: { min: 0, max: 20000, step: 1 } }}
          />

          <TextField
            fullWidth
            multiline
            minRows={2}
            label="Description (optional)"
            placeholder="Pacing cues, intervals, focus areas..."
            value={form.description}
            onChange={handleField('description')}
            slotProps={{ htmlInput: { maxLength: 500 } }}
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
          {saving ? 'Saving...' : template ? 'Save changes' : 'Create template'}
        </Button>
      </DialogActions>
    </Box>
  )
}

export default function TemplateFormDialog({ open, template, onClose, onSaved }) {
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
        <TemplateFormInner
          key={template ? `${template.id}:${template.updatedAt || ''}` : 'new-tpl'}
          template={template}
          onClose={onClose}
          onSaved={onSaved}
          onBusyChange={setBusy}
        />
      )}
    </Dialog>
  )
}
