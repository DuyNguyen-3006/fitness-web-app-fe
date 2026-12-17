import { useState } from 'react'
import {
  Alert,
  Box,
  Button,
  Chip,
  Divider,
  FormControl,
  Grid,
  InputLabel,
  MenuItem,
  Select,
  Skeleton,
  Stack,
  Typography,
} from '@mui/material'
import { Link } from 'react-router'

import { DISPLAY_FONT } from '@/app/theme.js'
import {
  ACTIVITY_TYPES,
  formatActivityType,
} from '@/features/activities/activityTypes.js'
import QuickLogDialog from '@/features/templates/components/QuickLogDialog.jsx'
import TemplateFormDialog from '@/features/templates/components/TemplateFormDialog.jsx'
import { useTemplates } from '@/features/templates/hooks/useTemplates.js'
import { TEMPLATE_SCOPE_OPTIONS } from '@/features/templates/templateUtils.js'
import { deleteTemplate } from '@/shared/api/apiConfig.js'
import PageHeader from '@/shared/ui/PageHeader.jsx'
import SectionCard from '@/shared/ui/SectionCard.jsx'

export default function TemplatesPage() {
  const [scope, setScope] = useState('all')
  const [typeFilter, setTypeFilter] = useState('')
  const { templates, loading, error, refresh } = useTemplates(scope, typeFilter)

  const [formOpen, setFormOpen] = useState(false)
  const [editingTemplate, setEditingTemplate] = useState(null)
  const [quickLogTemplate, setQuickLogTemplate] = useState(null)
  const [lastLogged, setLastLogged] = useState(null)
  const [deletingId, setDeletingId] = useState(null)
  const [deleteError, setDeleteError] = useState('')

  const handleDelete = async (template) => {
    if (!template?.id || template.systemTemplate || deletingId) return
    setDeletingId(template.id)
    setDeleteError('')
    try {
      await deleteTemplate(template.id)
      refresh()
    } catch (err) {
      console.error(err)
      setDeleteError(err?.apiMessage || 'Unable to delete workout template.')
    } finally {
      setDeletingId(null)
    }
  }

  return (
    <Stack spacing={3}>
      <PageHeader
        title="Workout templates"
        subtitle="Start sessions in one tap from built-in presets or your custom routines."
        action={
          <Button
            variant="contained"
            size="small"
            onClick={() => {
              setEditingTemplate(null)
              setFormOpen(true)
            }}
            sx={{ py: 0.85, px: 2 }}
          >
            New template
          </Button>
        }
      />

      {lastLogged && (
        <Alert
          severity="success"
          onClose={() => setLastLogged(null)}
          action={
            lastLogged.activity?.id && (
              <Button
                component={Link}
                to={`/activities/${encodeURIComponent(lastLogged.activity.id)}`}
                color="inherit"
                size="small"
              >
                View session →
              </Button>
            )
          }
        >
          Logged &ldquo;{lastLogged.templateName}&rdquo; (
          {lastLogged.activity?.duration} min ·{' '}
          {lastLogged.activity?.caloriesBurned} kcal). Goals, badges, and AI
          coaching are updating automatically.
        </Alert>
      )}

      {deleteError && (
        <Alert severity="error" role="alert" onClose={() => setDeleteError('')}>
          {deleteError}
        </Alert>
      )}

      <SectionCard sx={{ p: { xs: 2, sm: 2.5 } }}>
        <Box
          sx={{
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 2,
          }}
        >
          <Box
            role="group"
            aria-label="Template scope"
            sx={{
              display: 'inline-flex',
              p: 0.4,
              borderRadius: '6px',
              bgcolor: '#1B1E24',
              border: '1px solid',
              borderColor: 'divider',
            }}
          >
            {TEMPLATE_SCOPE_OPTIONS.map((option) => (
              <Button
                key={option.value}
                size="small"
                aria-pressed={scope === option.value}
                onClick={() => setScope(option.value)}
                sx={{
                  px: 1.5,
                  py: 0.45,
                  minWidth: 'auto',
                  fontSize: '0.78rem',
                  color:
                    scope === option.value
                      ? 'primary.contrastText'
                      : 'text.secondary',
                  bgcolor:
                    scope === option.value ? 'primary.main' : 'transparent',
                  '&:hover': {
                    bgcolor:
                      scope === option.value
                        ? 'primary.dark'
                        : 'rgba(255, 255, 255, 0.05)',
                  },
                }}
              >
                {option.label}
              </Button>
            ))}
          </Box>

          <FormControl size="small" sx={{ minWidth: 200 }}>
            <InputLabel id="tpl-filter-type-label">Discipline</InputLabel>
            <Select
              labelId="tpl-filter-type-label"
              label="Discipline"
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value)}
            >
              <MenuItem value="">All disciplines</MenuItem>
              {ACTIVITY_TYPES.map((option) => (
                <MenuItem key={option.value} value={option.value}>
                  {option.label}
                </MenuItem>
              ))}
            </Select>
          </FormControl>
        </Box>
      </SectionCard>

      {loading && (
        <Grid container spacing={2.5}>
          {[0, 1, 2, 3].map((idx) => (
            <Grid key={idx} size={{ xs: 12, sm: 6 }}>
              <Skeleton variant="rounded" height={210} />
            </Grid>
          ))}
        </Grid>
      )}

      {!loading && error && (
        <Alert
          severity="error"
          action={
            <Button color="inherit" size="small" onClick={refresh}>
              Retry
            </Button>
          }
        >
          Unable to load workout templates.
        </Alert>
      )}

      {!loading && !error && templates.length === 0 && (
        <SectionCard>
          <Typography variant="body2" color="text.secondary">
            {scope === 'personal'
              ? 'You have not created any personal templates yet. Click "New template" to build your first routine.'
              : 'No workout templates match the selected filters.'}
          </Typography>
        </SectionCard>
      )}

      {!loading && !error && templates.length > 0 && (
        <Grid container spacing={2.5}>
          {templates.map((template) => (
            <Grid key={template.id} size={{ xs: 12, sm: 6 }}>
              <SectionCard
                accent={!template.systemTemplate}
                sx={{
                  height: '100%',
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'space-between',
                  gap: 2,
                }}
              >
                <Box>
                  <Box
                    sx={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      gap: 1,
                      mb: 1.5,
                    }}
                  >
                    <Chip
                      label={formatActivityType(template.type)}
                      size="small"
                      sx={{
                        height: 24,
                        borderRadius: '6px',
                        fontSize: '0.72rem',
                        fontWeight: 700,
                        letterSpacing: '0.04em',
                        textTransform: 'uppercase',
                        bgcolor: 'rgba(224, 36, 56, 0.12)',
                        color: 'primary.light',
                        border: '1px solid rgba(224, 36, 56, 0.36)',
                      }}
                    />

                    <Chip
                      label={template.systemTemplate ? 'System preset' : 'Personal'}
                      size="small"
                      sx={{
                        height: 22,
                        borderRadius: '6px',
                        fontSize: '0.68rem',
                        fontWeight: 700,
                        letterSpacing: '0.05em',
                        textTransform: 'uppercase',
                        bgcolor: template.systemTemplate
                          ? 'rgba(124, 152, 182, 0.14)'
                          : 'rgba(52, 199, 123, 0.12)',
                        color: template.systemTemplate
                          ? 'info.main'
                          : 'success.main',
                        border: '1px solid',
                        borderColor: template.systemTemplate
                          ? 'rgba(124, 152, 182, 0.32)'
                          : 'rgba(52, 199, 123, 0.32)',
                      }}
                    />
                  </Box>

                  <Typography
                    component="h2"
                    variant="h6"
                    sx={{ fontWeight: 700, color: 'text.primary', mb: 0.75 }}
                  >
                    {template.name}
                  </Typography>

                  {template.description && (
                    <Typography
                      variant="body2"
                      color="text.secondary"
                      sx={{ lineHeight: 1.55, mb: 2 }}
                    >
                      {template.description}
                    </Typography>
                  )}

                  <Box sx={{ display: 'flex', alignItems: 'baseline', gap: 3 }}>
                    <Box>
                      <Typography
                        component="span"
                        sx={{
                          fontFamily: DISPLAY_FONT,
                          fontSize: '1.75rem',
                          fontWeight: 700,
                          lineHeight: 1,
                          fontVariantNumeric: 'tabular-nums',
                          color: 'text.primary',
                        }}
                      >
                        {template.defaultDuration}
                      </Typography>
                      <Typography
                        component="span"
                        sx={{
                          ml: 0.5,
                          fontSize: '0.7rem',
                          fontWeight: 600,
                          letterSpacing: '0.08em',
                          color: 'text.muted',
                        }}
                      >
                        MIN
                      </Typography>
                    </Box>

                    <Box>
                      <Typography
                        component="span"
                        sx={{
                          fontFamily: DISPLAY_FONT,
                          fontSize: '1.75rem',
                          fontWeight: 700,
                          lineHeight: 1,
                          fontVariantNumeric: 'tabular-nums',
                          color: 'text.primary',
                        }}
                      >
                        {template.estimatedCalories}
                      </Typography>
                      <Typography
                        component="span"
                        sx={{
                          ml: 0.5,
                          fontSize: '0.7rem',
                          fontWeight: 600,
                          letterSpacing: '0.08em',
                          color: 'text.muted',
                        }}
                      >
                        KCAL
                      </Typography>
                    </Box>
                  </Box>
                </Box>

                <Box>
                  <Divider sx={{ mb: 1.5 }} />
                  <Box
                    sx={{
                      display: 'flex',
                      flexWrap: 'wrap',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      gap: 1,
                    }}
                  >
                    <Button
                      variant="contained"
                      size="small"
                      disabled={deletingId === template.id}
                      aria-label={`Quick log ${template.name}`}
                      onClick={() => setQuickLogTemplate(template)}
                    >
                      Quick log
                    </Button>

                    {!template.systemTemplate && (
                      <Stack direction="row" spacing={0.75}>
                        <Button
                          size="small"
                          color="inherit"
                          disabled={Boolean(deletingId)}
                          onClick={() => {
                            setEditingTemplate(template)
                            setFormOpen(true)
                          }}
                          sx={{
                            color: 'text.secondary',
                            minWidth: 'auto',
                            px: 1,
                            fontSize: '0.76rem',
                          }}
                        >
                          Edit
                        </Button>
                        <Button
                          size="small"
                          color="error"
                          aria-label={`Delete template ${template.name}`}
                          disabled={Boolean(deletingId)}
                          onClick={() => handleDelete(template)}
                          sx={{
                            minWidth: 'auto',
                            px: 1,
                            fontSize: '0.76rem',
                          }}
                        >
                          {deletingId === template.id ? 'Removing...' : 'Delete'}
                        </Button>
                      </Stack>
                    )}
                  </Box>
                </Box>
              </SectionCard>
            </Grid>
          ))}
        </Grid>
      )}

      <TemplateFormDialog
        open={formOpen}
        template={editingTemplate}
        onClose={() => {
          setFormOpen(false)
          setEditingTemplate(null)
        }}
        onSaved={refresh}
      />

      <QuickLogDialog
        template={quickLogTemplate}
        onClose={() => setQuickLogTemplate(null)}
        onLogged={(activity, tpl) => {
          setLastLogged({ activity, templateName: tpl.name })
        }}
      />
    </Stack>
  )
}
