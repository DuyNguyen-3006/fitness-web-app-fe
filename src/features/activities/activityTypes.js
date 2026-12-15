export const ACTIVITY_TYPES = [
  { value: 'RUNNING', label: 'Running' },
  { value: 'WALKING', label: 'Walking' },
  { value: 'CYCLING', label: 'Cycling' },
  { value: 'SWIMMING', label: 'Swimming' },
  { value: 'YOGA', label: 'Yoga' },
  { value: 'WEIGHT_LIFTING', label: 'Weight Lifting' },
  { value: 'HIIT', label: 'HIIT' },
  { value: 'PILATES', label: 'Pilates' },
  { value: 'DANCING', label: 'Dancing' },
  { value: 'ROWING', label: 'Rowing' },
  { value: 'CARDIO', label: 'Cardio' },
  { value: 'STRETCHING', label: 'Stretching' },
  { value: 'OTHER', label: 'Other' },
]

const ACTIVITY_TYPE_MAP = Object.fromEntries(
  ACTIVITY_TYPES.map((item) => [item.value, item.label]),
)

export function formatActivityType(value) {
  if (!value) return 'Activity'
  if (ACTIVITY_TYPE_MAP[value]) return ACTIVITY_TYPE_MAP[value]
  return String(value)
    .toLowerCase()
    .split('_')
    .filter(Boolean)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(' ')
}
