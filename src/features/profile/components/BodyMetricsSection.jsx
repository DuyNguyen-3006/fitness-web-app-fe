import { useState } from 'react'
import {
  Alert,
  Box,
  Button,
  Grid,
  Skeleton,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TextField,
  Typography,
} from '@mui/material'

import {
  buildBodyMetricPayload,
  getUtcTodayIso,
  validateBodyMetricForm,
} from '@/features/profile/profileUtils.js'
import { deleteBodyMetric, logBodyMetric } from '@/shared/api/apiConfig.js'
import SectionCard from '@/shared/ui/SectionCard.jsx'

function createInitialMetricForm() {
  return {
    weightKg: '',
    recordedDate: getUtcTodayIso(),
    bodyFatPercentage: '',
    muscleMassKg: '',
    waistCm: '',
    chestCm: '',
    hipCm: '',
    note: '',
  }
}

export default function BodyMetricsSection({
  logs = [],
  loading,
  error,
  onChanged,
  onRetry,
}) {
  const [form, setForm] = useState(createInitialMetricForm)
  const [submitting, setSubmitting] = useState(false)
  const [submitError, setSubmitError] = useState('')
  const [deletingId, setDeletingId] = useState(null)
  const [deleteError, setDeleteError] = useState('')

  const handleFieldChange = (field) => (event) => {
    setForm((prev) => ({ ...prev, [field]: event.target.value }))
    setSubmitError('')
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    const validationError = validateBodyMetricForm(form, getUtcTodayIso())
    if (validationError) {
      setSubmitError(validationError)
      return
    }

    setSubmitting(true)
    setSubmitError('')
    try {
      await logBodyMetric(buildBodyMetricPayload(form))
      setForm(createInitialMetricForm())
      onChanged?.()
    } catch (err) {
      console.error(err)
      setSubmitError(
        err?.apiMessage || 'Unable to log body measurement. Please try again.',
      )
    } finally {
      setSubmitting(false)
    }
  }

  const handleDelete = async (logId) => {
    if (!logId || deletingId) return
    setDeletingId(logId)
    setDeleteError('')
    try {
      await deleteBodyMetric(logId)
      onChanged?.()
    } catch (err) {
      console.error(err)
      setDeleteError(
        err?.apiMessage || 'Unable to delete measurement log. Please try again.',
      )
    } finally {
      setDeletingId(null)
    }
  }

  const formatMeasurements = (log) => {
    const parts = []
    if (log.waistCm != null) parts.push(`W ${log.waistCm}`)
    if (log.chestCm != null) parts.push(`C ${log.chestCm}`)
    if (log.hipCm != null) parts.push(`H ${log.hipCm}`)
    return parts.length > 0 ? `${parts.join(' / ')} cm` : '—'
  }

  return (
    <Stack spacing={3}>
      <SectionCard>
        <Box component="form" onSubmit={handleSubmit} noValidate>
          <Stack spacing={2}>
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
                Check-In
              </Typography>
              <Typography component="h2" variant="h5">
                Log Body Measurement
              </Typography>
            </Box>

            <Grid container spacing={1.75}>
              <Grid size={{ xs: 12, sm: 6, md: 3 }}>
                <TextField
                  fullWidth
                  required
                  size="small"
                  label="Weight (kg)"
                  type="number"
                  value={form.weightKg}
                  onChange={handleFieldChange('weightKg')}
                  slotProps={{ htmlInput: { min: 20, max: 500, step: 0.1 } }}
                />
              </Grid>
              <Grid size={{ xs: 12, sm: 6, md: 3 }}>
                <TextField
                  fullWidth
                  size="small"
                  label="Recorded date"
                  type="date"
                  value={form.recordedDate}
                  onChange={handleFieldChange('recordedDate')}
                  slotProps={{ inputLabel: { shrink: true } }}
                />
              </Grid>
              <Grid size={{ xs: 12, sm: 6, md: 3 }}>
                <TextField
                  fullWidth
                  size="small"
                  label="Body fat (%)"
                  type="number"
                  value={form.bodyFatPercentage}
                  onChange={handleFieldChange('bodyFatPercentage')}
                  slotProps={{ htmlInput: { min: 1, max: 70, step: 0.1 } }}
                />
              </Grid>
              <Grid size={{ xs: 12, sm: 6, md: 3 }}>
                <TextField
                  fullWidth
                  size="small"
                  label="Muscle mass (kg)"
                  type="number"
                  value={form.muscleMassKg}
                  onChange={handleFieldChange('muscleMassKg')}
                  slotProps={{ htmlInput: { min: 5, max: 250, step: 0.1 } }}
                />
              </Grid>
              <Grid size={{ xs: 12, sm: 4, md: 2 }}>
                <TextField
                  fullWidth
                  size="small"
                  label="Waist (cm)"
                  type="number"
                  value={form.waistCm}
                  onChange={handleFieldChange('waistCm')}
                  slotProps={{ htmlInput: { min: 30, max: 300, step: 0.1 } }}
                />
              </Grid>
              <Grid size={{ xs: 12, sm: 4, md: 2 }}>
                <TextField
                  fullWidth
                  size="small"
                  label="Chest (cm)"
                  type="number"
                  value={form.chestCm}
                  onChange={handleFieldChange('chestCm')}
                  slotProps={{ htmlInput: { min: 30, max: 300, step: 0.1 } }}
                />
              </Grid>
              <Grid size={{ xs: 12, sm: 4, md: 2 }}>
                <TextField
                  fullWidth
                  size="small"
                  label="Hip (cm)"
                  type="number"
                  value={form.hipCm}
                  onChange={handleFieldChange('hipCm')}
                  slotProps={{ htmlInput: { min: 30, max: 300, step: 0.1 } }}
                />
              </Grid>
              <Grid size={{ xs: 12, md: 6 }}>
                <TextField
                  fullWidth
                  size="small"
                  label="Note (optional)"
                  placeholder="Morning weigh-in, post-training..."
                  value={form.note}
                  onChange={handleFieldChange('note')}
                  slotProps={{ htmlInput: { maxLength: 500 } }}
                />
              </Grid>
            </Grid>

            {submitError && (
              <Alert severity="error" role="alert">
                {submitError}
              </Alert>
            )}

            <Box sx={{ display: 'flex', justifyContent: 'flex-end' }}>
              <Button
                type="submit"
                variant="contained"
                disabled={submitting}
              >
                {submitting ? 'Logging...' : 'Log measurement'}
              </Button>
            </Box>
          </Stack>
        </Box>
      </SectionCard>

      <SectionCard>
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
          History
        </Typography>
        <Typography component="h2" variant="h5" sx={{ mb: 2 }}>
          Body Metric Logs
        </Typography>

        {deleteError && (
          <Alert severity="error" role="alert" sx={{ mb: 2 }}>
            {deleteError}
          </Alert>
        )}

        {loading && (
          <Stack spacing={1.25}>
            {[0, 1, 2].map((idx) => (
              <Skeleton key={idx} variant="rounded" height={44} />
            ))}
          </Stack>
        )}

        {!loading && error && (
          <Alert
            severity="error"
            action={
              onRetry && (
                <Button color="inherit" size="small" onClick={onRetry}>
                  Retry
                </Button>
              )
            }
          >
            Unable to load body metric logs.
          </Alert>
        )}

        {!loading && !error && logs.length === 0 && (
          <Typography variant="body2" color="text.secondary">
            No body measurements recorded yet. Use the check-in form above to
            record your baseline.
          </Typography>
        )}

        {!loading && !error && logs.length > 0 && (
          <TableContainer>
            <Table size="small" aria-label="Body metric history">
              <TableHead>
                <TableRow>
                  <TableCell sx={{ color: 'text.muted', fontSize: '0.72rem', textTransform: 'uppercase', letterSpacing: '0.06em', fontWeight: 700 }}>
                    Date
                  </TableCell>
                  <TableCell align="right" sx={{ color: 'text.muted', fontSize: '0.72rem', textTransform: 'uppercase', letterSpacing: '0.06em', fontWeight: 700 }}>
                    Weight
                  </TableCell>
                  <TableCell align="right" sx={{ color: 'text.muted', fontSize: '0.72rem', textTransform: 'uppercase', letterSpacing: '0.06em', fontWeight: 700 }}>
                    Body Fat
                  </TableCell>
                  <TableCell align="right" sx={{ color: 'text.muted', fontSize: '0.72rem', textTransform: 'uppercase', letterSpacing: '0.06em', fontWeight: 700 }}>
                    Muscle
                  </TableCell>
                  <TableCell align="right" sx={{ color: 'text.muted', fontSize: '0.72rem', textTransform: 'uppercase', letterSpacing: '0.06em', fontWeight: 700 }}>
                    BMI
                  </TableCell>
                  <TableCell sx={{ color: 'text.muted', fontSize: '0.72rem', textTransform: 'uppercase', letterSpacing: '0.06em', fontWeight: 700 }}>
                    Measurements
                  </TableCell>
                  <TableCell sx={{ color: 'text.muted', fontSize: '0.72rem', textTransform: 'uppercase', letterSpacing: '0.06em', fontWeight: 700 }}>
                    Note
                  </TableCell>
                  <TableCell align="right" sx={{ color: 'text.muted', fontSize: '0.72rem', textTransform: 'uppercase', letterSpacing: '0.06em', fontWeight: 700 }}>
                    Action
                  </TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {logs.map((log) => (
                  <TableRow
                    key={log.id}
                    sx={{
                      '&:last-child td': { borderBottom: 0 },
                      '&:hover': { bgcolor: 'rgba(255, 255, 255, 0.025)' },
                    }}
                  >
                    <TableCell sx={{ fontVariantNumeric: 'tabular-nums', whiteSpace: 'nowrap' }}>
                      {log.recordedDate || '—'}
                    </TableCell>
                    <TableCell align="right" sx={{ fontWeight: 700, fontVariantNumeric: 'tabular-nums', whiteSpace: 'nowrap' }}>
                      {log.weightKg != null ? `${Number(log.weightKg).toFixed(1)} kg` : '—'}
                    </TableCell>
                    <TableCell align="right" sx={{ fontVariantNumeric: 'tabular-nums', color: 'text.secondary' }}>
                      {log.bodyFatPercentage != null
                        ? `${Number(log.bodyFatPercentage).toFixed(1)}%`
                        : '—'}
                    </TableCell>
                    <TableCell align="right" sx={{ fontVariantNumeric: 'tabular-nums', color: 'text.secondary' }}>
                      {log.muscleMassKg != null
                        ? `${Number(log.muscleMassKg).toFixed(1)} kg`
                        : '—'}
                    </TableCell>
                    <TableCell align="right" sx={{ fontVariantNumeric: 'tabular-nums', color: 'text.secondary' }}>
                      {log.bmi != null ? Number(log.bmi).toFixed(1) : '—'}
                    </TableCell>
                    <TableCell sx={{ fontVariantNumeric: 'tabular-nums', color: 'text.secondary', whiteSpace: 'nowrap' }}>
                      {formatMeasurements(log)}
                    </TableCell>
                    <TableCell sx={{ color: 'text.secondary', maxWidth: 220 }}>
                      <Typography variant="caption" noWrap sx={{ display: 'block' }}>
                        {log.note || '—'}
                      </Typography>
                    </TableCell>
                    <TableCell align="right">
                      <Button
                        size="small"
                        color="error"
                        aria-label={`Delete body metric log from ${log.recordedDate || 'unknown date'}`}
                        disabled={Boolean(deletingId)}
                        onClick={() => handleDelete(log.id)}
                        sx={{ minWidth: 'auto', px: 1, fontSize: '0.75rem' }}
                      >
                        {deletingId === log.id ? 'Removing...' : 'Delete'}
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        )}
      </SectionCard>
    </Stack>
  )
}
