import {
  Alert,
  Box,
  Button,
  Skeleton,
  Stack,
  Tooltip,
  Typography,
} from '@mui/material'

import { DISPLAY_FONT } from '@/app/theme.js'
import {
  computeWeightChartDomain,
  sortLogsChronologically,
} from '@/features/profile/profileUtils.js'
import SectionCard from '@/shared/ui/SectionCard.jsx'

const CHART_WIDTH = 640
const CHART_HEIGHT = 220
const PAD = { top: 20, right: 24, bottom: 32, left: 48 }

export default function WeightProgressChart({
  logs = [],
  targetWeightKg = null,
  loading,
  error,
  onRetry,
}) {
  const points = sortLogsChronologically(logs)
  const latest = points.length > 0 ? points[points.length - 1] : null
  const validTarget =
    targetWeightKg != null && Number.isFinite(Number(targetWeightKg))
      ? Number(targetWeightKg)
      : null
  const deltaToTarget =
    latest && validTarget !== null
      ? Number(latest.weightKg) - validTarget
      : null

  const domain = computeWeightChartDomain(points, targetWeightKg)
  const plotW = CHART_WIDTH - PAD.left - PAD.right
  const plotH = CHART_HEIGHT - PAD.top - PAD.bottom
  const span = Math.max(0.1, domain.max - domain.min)

  const toX = (index) => {
    if (points.length <= 1) return PAD.left + plotW / 2
    return PAD.left + (index / (points.length - 1)) * plotW
  }
  const toY = (weight) =>
    PAD.top + ((domain.max - Number(weight)) / span) * plotH

  const polylinePoints = points
    .map((pt, idx) => `${toX(idx).toFixed(1)},${toY(pt.weightKg).toFixed(1)}`)
    .join(' ')

  const areaPath =
    points.length > 1
      ? `M ${toX(0).toFixed(1)},${(PAD.top + plotH).toFixed(1)} L ${points
          .map((pt, idx) => `${toX(idx).toFixed(1)},${toY(pt.weightKg).toFixed(1)}`)
          .join(' L ')} L ${toX(points.length - 1).toFixed(1)},${(
          PAD.top + plotH
        ).toFixed(1)} Z`
      : null

  const yTicks = [
    domain.max,
    Number(((domain.max + domain.min) / 2).toFixed(1)),
    domain.min,
  ]

  const targetY =
    targetWeightKg != null && Number.isFinite(Number(targetWeightKg))
      ? toY(targetWeightKg)
      : null

  return (
    <SectionCard sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
      <Box
        sx={{
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'flex-start',
          justifyContent: 'space-between',
          gap: 1.5,
          mb: 2,
        }}
      >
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
            Body Composition
          </Typography>
          <Typography component="h2" variant="h5">
            Weight Progress
          </Typography>
        </Box>

        {!loading && !error && latest && (
          <Stack direction="row" spacing={2} alignItems="baseline" flexWrap="wrap" useFlexGap>
            <Box>
              <Typography
                component="span"
                sx={{
                  fontFamily: DISPLAY_FONT,
                  fontSize: '1.6rem',
                  fontWeight: 700,
                  fontVariantNumeric: 'tabular-nums',
                  color: 'text.primary',
                }}
              >
                {Number(latest.weightKg).toFixed(1)}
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
                KG LATEST
              </Typography>
            </Box>

            {deltaToTarget !== null && (
              <Typography
                variant="caption"
                sx={{
                  fontWeight: 600,
                  fontVariantNumeric: 'tabular-nums',
                  color:
                    Math.abs(deltaToTarget) <= 0.5
                      ? 'success.main'
                      : 'text.secondary',
                }}
              >
                {Math.abs(deltaToTarget) <= 0.1
                  ? 'On target'
                  : `${deltaToTarget > 0 ? '+' : ''}${deltaToTarget.toFixed(1)} kg vs target (${Number(targetWeightKg).toFixed(1)} kg)`}
              </Typography>
            )}
          </Stack>
        )}
      </Box>

      {loading && <Skeleton variant="rounded" height={220} />}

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
          Unable to load body metric history.
        </Alert>
      )}

      {!loading && !error && points.length === 0 && (
        <Box
          sx={{
            flex: 1,
            minHeight: 200,
            display: 'grid',
            placeItems: 'center',
            borderRadius: '6px',
            border: '1px dashed',
            borderColor: 'divider',
            px: 2,
          }}
        >
          <Typography variant="body2" color="text.secondary" textAlign="center">
            Log your weight below to plot progress against your target weight.
          </Typography>
        </Box>
      )}

      {!loading && !error && points.length > 0 && (
        <Box sx={{ width: '100%', overflowX: 'auto' }}>
          <Box
            component="svg"
            viewBox={`0 0 ${CHART_WIDTH} ${CHART_HEIGHT}`}
            role="img"
            aria-label="Weight progress chart"
            sx={{ width: '100%', minWidth: 320, height: 'auto', display: 'block' }}
          >
            {yTicks.map((tick) => {
              const y = toY(tick)
              return (
                <g key={tick}>
                  <line
                    x1={PAD.left}
                    y1={y}
                    x2={CHART_WIDTH - PAD.right}
                    y2={y}
                    stroke="rgba(255,255,255,0.08)"
                    strokeWidth="1"
                  />
                  <text
                    x={PAD.left - 8}
                    y={y + 4}
                    textAnchor="end"
                    fill="#6B717E"
                    fontSize="11"
                    style={{ fontVariantNumeric: 'tabular-nums' }}
                  >
                    {tick.toFixed(1)}
                  </text>
                </g>
              )
            })}

            {targetY !== null && (
              <g>
                <line
                  x1={PAD.left}
                  y1={targetY}
                  x2={CHART_WIDTH - PAD.right}
                  y2={targetY}
                  stroke="#34C77B"
                  strokeWidth="1.5"
                  strokeDasharray="5 4"
                />
                <text
                  x={CHART_WIDTH - PAD.right}
                  y={Math.max(PAD.top + 10, targetY - 6)}
                  textAnchor="end"
                  fill="#34C77B"
                  fontSize="11"
                  fontWeight="600"
                >
                  Target {Number(targetWeightKg).toFixed(1)} kg
                </text>
              </g>
            )}

            {areaPath && (
              <path d={areaPath} fill="rgba(224, 36, 56, 0.12)" />
            )}

            {points.length > 1 && (
              <polyline
                fill="none"
                stroke="#E02438"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
                points={polylinePoints}
              />
            )}

            {points.map((pt, idx) => {
              const cx = toX(idx)
              const cy = toY(pt.weightKg)
              return (
                <Tooltip
                  key={pt.id || `${pt.recordedDate}-${idx}`}
                  arrow
                  placement="top"
                  title={
                    <Box sx={{ py: 0.25 }}>
                      <Typography variant="caption" sx={{ fontWeight: 700, display: 'block' }}>
                        {pt.recordedDate}
                      </Typography>
                      <Typography variant="caption" sx={{ display: 'block', fontVariantNumeric: 'tabular-nums' }}>
                        {Number(pt.weightKg).toFixed(1)} kg
                        {pt.bodyFatPercentage != null
                          ? ` · ${Number(pt.bodyFatPercentage).toFixed(1)}% fat`
                          : ''}
                        {pt.bmi != null ? ` · BMI ${Number(pt.bmi).toFixed(1)}` : ''}
                      </Typography>
                    </Box>
                  }
                >
                  <Box
                    component="circle"
                    cx={cx}
                    cy={cy}
                    r={points.length === 1 ? 5.5 : 4}
                    fill="#F25566"
                    stroke="#0B0C0E"
                    strokeWidth="2"
                    tabIndex={0}
                    role="img"
                    aria-label={`${pt.recordedDate}: ${Number(pt.weightKg).toFixed(1)} kg`}
                    sx={{
                      cursor: 'pointer',
                      outline: 'none',
                      '&:focus-visible': {
                        stroke: '#FFFFFF',
                        strokeWidth: 3,
                      },
                    }}
                  />
                </Tooltip>
              )
            })}

            {points.length > 0 && (
              <>
                <text
                  x={toX(0)}
                  y={CHART_HEIGHT - 8}
                  textAnchor={points.length === 1 ? 'middle' : 'start'}
                  fill="#6B717E"
                  fontSize="11"
                >
                  {points[0].recordedDate}
                </text>
                {points.length > 1 && (
                  <text
                    x={toX(points.length - 1)}
                    y={CHART_HEIGHT - 8}
                    textAnchor="end"
                    fill="#6B717E"
                    fontSize="11"
                  >
                    {points[points.length - 1].recordedDate}
                  </text>
                )}
              </>
            )}
          </Box>
        </Box>
      )}
    </SectionCard>
  )
}
