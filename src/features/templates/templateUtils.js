export const TEMPLATE_SCOPE_OPTIONS = [
  { value: 'all', label: 'All templates' },
  { value: 'system', label: 'System presets' },
  { value: 'personal', label: 'My templates' },
]

export function validateTemplateForm(form) {
  const name = String(form.name ?? '').trim()
  if (!name) return 'Template name is required.'
  if (name.length > 120) return 'Template name must be at most 120 characters.'

  const description = String(form.description ?? '')
  if (description.length > 500) {
    return 'Description must be at most 500 characters.'
  }

  if (!form.type) return 'Activity type is required.'

  const durationRaw = String(form.defaultDuration ?? '').trim()
  if (!durationRaw) return 'Default duration is required.'
  const duration = Number(durationRaw)
  if (!Number.isInteger(duration) || duration < 1 || duration > 1440) {
    return 'Default duration must be a whole number between 1 and 1,440 minutes.'
  }

  const caloriesRaw = String(form.estimatedCalories ?? '').trim()
  if (!caloriesRaw) return 'Estimated calories is required.'
  const calories = Number(caloriesRaw)
  if (!Number.isInteger(calories) || calories < 0 || calories > 20000) {
    return 'Estimated calories must be a whole number between 0 and 20,000.'
  }

  return null
}

export function buildTemplatePayload(form, existingMetrics = null) {
  const description = String(form.description ?? '').trim()
  return {
    name: String(form.name).trim(),
    description: description || null,
    type: form.type,
    defaultDuration: Math.round(Number(form.defaultDuration)),
    estimatedCalories: Math.round(Number(form.estimatedCalories)),
    defaultMetrics: existingMetrics ?? {},
  }
}

export function validateQuickLogForm(form) {
  const durationRaw = String(form.duration ?? '').trim()
  if (durationRaw) {
    const duration = Number(durationRaw)
    if (!Number.isInteger(duration) || duration < 1 || duration > 1440) {
      return 'Duration must be a whole number between 1 and 1,440 minutes.'
    }
  }

  const caloriesRaw = String(form.caloriesBurned ?? '').trim()
  if (caloriesRaw) {
    const calories = Number(caloriesRaw)
    if (!Number.isInteger(calories) || calories < 0 || calories > 20000) {
      return 'Calories burned must be a whole number between 0 and 20,000.'
    }
  }

  return null
}

export function buildQuickLogPayload(form) {
  const payload = {}
  if (String(form.duration ?? '').trim()) {
    payload.duration = Math.round(Number(form.duration))
  }
  if (String(form.caloriesBurned ?? '').trim()) {
    payload.caloriesBurned = Math.round(Number(form.caloriesBurned))
  }
  return Object.keys(payload).length > 0 ? payload : null
}
