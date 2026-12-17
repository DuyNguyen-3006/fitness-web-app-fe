export const GENDER_OPTIONS = [
  { value: 'MALE', label: 'Male' },
  { value: 'FEMALE', label: 'Female' },
  { value: 'OTHER', label: 'Other' },
]

export const FITNESS_LEVEL_OPTIONS = [
  { value: 'SEDENTARY', label: 'Sedentary (Desk job, little exercise)' },
  { value: 'LIGHT', label: 'Light (1–3 workouts/week)' },
  { value: 'MODERATE', label: 'Moderate (3–5 workouts/week)' },
  { value: 'ACTIVE', label: 'Active (6–7 workouts/week)' },
  { value: 'VERY_ACTIVE', label: 'Very Active (Intense daily training)' },
]

export const PRIMARY_GOAL_OPTIONS = [
  { value: 'LOSE_WEIGHT', label: 'Lose Weight' },
  { value: 'MAINTAIN', label: 'Maintain Weight' },
  { value: 'GAIN_MUSCLE', label: 'Gain Muscle' },
  { value: 'IMPROVE_ENDURANCE', label: 'Improve Endurance' },
  { value: 'GENERAL_FITNESS', label: 'General Fitness' },
]

const GOAL_LABELS = Object.fromEntries(
  PRIMARY_GOAL_OPTIONS.map((item) => [item.value, item.label]),
)

export function formatPrimaryGoal(goal) {
  if (!goal) return 'Not set'
  return GOAL_LABELS[goal] || String(goal).replaceAll('_', ' ')
}

const BMI_CATEGORY_LABELS = {
  UNDERWEIGHT: 'Underweight',
  NORMAL: 'Normal',
  OVERWEIGHT: 'Overweight',
  OBESE: 'Obese',
}

export function formatBmiCategory(category) {
  if (!category) return 'Index'
  const key = String(category).trim().toUpperCase()
  if (BMI_CATEGORY_LABELS[key]) return BMI_CATEGORY_LABELS[key]
  return String(category)
    .toLowerCase()
    .split('_')
    .filter(Boolean)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(' ')
}

export function getUtcTodayIso(now = new Date()) {
  return now.toISOString().slice(0, 10)
}

export function getBmiCategoryColor(category) {
  const normalized = String(category || '').toUpperCase()
  if (normalized.includes('NORMAL') || normalized.includes('HEALTHY')) {
    return 'success.main'
  }
  if (normalized.includes('UNDER') || normalized.includes('OVER')) {
    return 'warning.main'
  }
  if (normalized.includes('OBESE')) {
    return 'error.main'
  }
  return 'text.secondary'
}

export function parseOptionalNumber(rawValue) {
  if (rawValue === null || rawValue === undefined) return null
  const trimmed = String(rawValue).trim()
  if (!trimmed) return null
  const parsed = Number(trimmed)
  return Number.isFinite(parsed) ? parsed : Number.NaN
}

export function validateFitnessProfileForm(form, todayIso) {
  const heightCm = parseOptionalNumber(form.heightCm)
  if (heightCm === null || Number.isNaN(heightCm) || heightCm < 50 || heightCm > 300) {
    return 'Height must be between 50 and 300 cm.'
  }

  const weightKg = parseOptionalNumber(form.weightKg)
  if (weightKg === null || Number.isNaN(weightKg) || weightKg < 20 || weightKg > 500) {
    return 'Weight must be between 20 and 500 kg.'
  }

  const targetWeightKg = parseOptionalNumber(form.targetWeightKg)
  if (
    targetWeightKg !== null &&
    (Number.isNaN(targetWeightKg) || targetWeightKg < 20 || targetWeightKg > 500)
  ) {
    return 'Target weight must be between 20 and 500 kg.'
  }

  if (!form.dateOfBirth || !/^\d{4}-\d{2}-\d{2}$/.test(form.dateOfBirth)) {
    return 'Date of birth is required.'
  }
  if (todayIso && form.dateOfBirth >= todayIso) {
    return 'Date of birth must be in the past.'
  }

  if (!form.gender) return 'Gender is required.'
  if (!form.fitnessLevel) return 'Fitness level is required.'
  if (!form.primaryGoal) return 'Primary goal is required.'

  const days = parseOptionalNumber(form.weeklyAvailabilityDays)
  if (
    days === null ||
    Number.isNaN(days) ||
    !Number.isInteger(days) ||
    days < 1 ||
    days > 7
  ) {
    return 'Weekly availability must be a whole number from 1 to 7 days.'
  }

  return null
}

export function buildFitnessProfilePayload(form) {
  return {
    heightCm: Number(form.heightCm),
    weightKg: Number(form.weightKg),
    targetWeightKg: parseOptionalNumber(form.targetWeightKg),
    dateOfBirth: form.dateOfBirth,
    gender: form.gender,
    fitnessLevel: form.fitnessLevel,
    primaryGoal: form.primaryGoal,
    weeklyAvailabilityDays: Math.round(Number(form.weeklyAvailabilityDays)),
  }
}

export function validateBodyMetricForm(form, todayUtcIso = null) {
  const weightKg = parseOptionalNumber(form.weightKg)
  if (weightKg === null || Number.isNaN(weightKg) || weightKg < 20 || weightKg > 500) {
    return 'Weight must be between 20 and 500 kg.'
  }

  const bodyFat = parseOptionalNumber(form.bodyFatPercentage)
  if (bodyFat !== null && (Number.isNaN(bodyFat) || bodyFat < 1 || bodyFat > 70)) {
    return 'Body fat percentage must be between 1% and 70%.'
  }

  const muscle = parseOptionalNumber(form.muscleMassKg)
  if (muscle !== null && (Number.isNaN(muscle) || muscle < 5 || muscle > 250)) {
    return 'Muscle mass must be between 5 and 250 kg.'
  }

  for (const [field, label] of [
    ['waistCm', 'Waist'],
    ['chestCm', 'Chest'],
    ['hipCm', 'Hip'],
  ]) {
    const val = parseOptionalNumber(form[field])
    if (val !== null && (Number.isNaN(val) || val < 30 || val > 300)) {
      return `${label} measurement must be between 30 and 300 cm.`
    }
  }

  if (form.recordedDate) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(form.recordedDate)) {
      return 'Recorded date must be a valid date.'
    }
    if (todayUtcIso && form.recordedDate > todayUtcIso) {
      return 'Recorded date cannot be in the future (UTC).'
    }
  }

  if (form.note && String(form.note).length > 500) {
    return 'Note must be at most 500 characters.'
  }

  return null
}

export function buildBodyMetricPayload(form) {
  const payload = {
    weightKg: Number(form.weightKg),
    bodyFatPercentage: parseOptionalNumber(form.bodyFatPercentage),
    muscleMassKg: parseOptionalNumber(form.muscleMassKg),
    waistCm: parseOptionalNumber(form.waistCm),
    chestCm: parseOptionalNumber(form.chestCm),
    hipCm: parseOptionalNumber(form.hipCm),
    note: typeof form.note === 'string' && form.note.trim() ? form.note.trim() : null,
    recordedDate: form.recordedDate || null,
  }
  return payload
}

export function sortLogsChronologically(logs = []) {
  if (!Array.isArray(logs)) return []
  return [...logs]
    .filter((item) => item && item.weightKg != null)
    .sort((a, b) => {
      const dateCmp = String(a.recordedDate || '').localeCompare(
        String(b.recordedDate || ''),
      )
      if (dateCmp !== 0) return dateCmp
      return String(a.createdAt || '').localeCompare(String(b.createdAt || ''))
    })
}

export function computeWeightChartDomain(logs = [], targetWeightKg = null) {
  const weights = logs
    .map((item) => Number(item?.weightKg))
    .filter((n) => Number.isFinite(n))
  if (targetWeightKg != null && Number.isFinite(Number(targetWeightKg))) {
    weights.push(Number(targetWeightKg))
  }
  if (weights.length === 0) {
    return { min: 50, max: 90 }
  }
  const rawMin = Math.min(...weights)
  const rawMax = Math.max(...weights)
  const span = rawMax - rawMin
  const pad = span < 2 ? 2 : Math.max(1, span * 0.15)
  return {
    min: Math.max(0, Math.floor((rawMin - pad) * 10) / 10),
    max: Math.ceil((rawMax + pad) * 10) / 10,
  }
}
