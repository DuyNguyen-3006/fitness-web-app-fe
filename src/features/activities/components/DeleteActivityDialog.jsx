import { useState } from 'react'
import {
  Alert,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Typography,
} from '@mui/material'

import { formatActivityType } from '@/features/activities/activityTypes.js'
import { deleteActivity } from '@/shared/api/apiConfig.js'

function DeleteActivityDialogBody({ activity, onClose, onDeleted, onBusyChange }) {
  const [deleting, setDeleting] = useState(false)
  const [error, setError] = useState('')

  const handleConfirm = async () => {
    setDeleting(true)
    onBusyChange?.(true)
    setError('')
    try {
      await deleteActivity(activity.id)
      onBusyChange?.(false)
      onDeleted?.(activity)
      onClose()
    } catch (err) {
      console.error(err)
      setError(
        err?.apiMessage || 'Unable to delete workout. Please try again.',
      )
      setDeleting(false)
      onBusyChange?.(false)
    }
  }

  return (
    <>
      <DialogTitle sx={{ fontWeight: 700, pb: 1 }}>Delete workout?</DialogTitle>
      <DialogContent>
        <Typography variant="body2" color="text.secondary" sx={{ lineHeight: 1.6 }}>
          Delete this{' '}
          <Typography component="span" variant="body2" color="text.primary" sx={{ fontWeight: 600 }}>
            {formatActivityType(activity.type)}
          </Typography>{' '}
          session ({activity.duration} min, {activity.caloriesBurned} kcal)? Its
          AI coaching recommendation will also be removed.
        </Typography>
        {error && (
          <Alert severity="error" role="alert" sx={{ mt: 2 }}>
            {error}
          </Alert>
        )}
      </DialogContent>
      <DialogActions sx={{ px: 3, pb: 2.5, gap: 1 }}>
        <Button
          onClick={onClose}
          variant="outlined"
          color="inherit"
          disabled={deleting}
        >
          Cancel
        </Button>
        <Button
          onClick={handleConfirm}
          variant="contained"
          color="primary"
          disabled={deleting}
        >
          {deleting ? 'Deleting...' : 'Delete workout'}
        </Button>
      </DialogActions>
    </>
  )
}

export default function DeleteActivityDialog({ activity, onClose, onDeleted }) {
  const [busy, setBusy] = useState(false)

  const handleClose = () => {
    if (!busy) {
      onClose()
    }
  }

  return (
    <Dialog
      open={Boolean(activity)}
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
            borderTopColor: 'error.main',
            borderRadius: '8px',
          },
        },
      }}
    >
      {activity && (
        <DeleteActivityDialogBody
          key={activity.id}
          activity={activity}
          onClose={onClose}
          onDeleted={onDeleted}
          onBusyChange={setBusy}
        />
      )}
    </Dialog>
  )
}
