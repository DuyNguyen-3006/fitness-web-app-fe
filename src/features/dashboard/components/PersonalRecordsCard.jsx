import {
  Alert,
  Box,
  Button,
  Chip,
  Skeleton,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Typography,
} from '@mui/material'
import { Link } from 'react-router'

import { DISPLAY_FONT } from '@/app/theme.js'
import { formatActivityType } from '@/features/activities/activityTypes.js'
import SectionCard from '@/shared/ui/SectionCard.jsx'

function RecordValue({ metric, unit, decimals = 0 }) {
  if (!metric || metric.value == null) {
    return (
      <Typography variant="body2" color="text.muted">
        —
      </Typography>
    )
  }

  const formatted =
    decimals > 0
      ? Number(metric.value).toFixed(decimals)
      : Number(metric.value).toLocaleString()

  const content = (
    <Box>
      <Box sx={{ display: 'inline-flex', alignItems: 'baseline', gap: 0.5 }}>
        <Typography
          component="span"
          sx={{
            fontFamily: DISPLAY_FONT,
            fontSize: '1.25rem',
            fontWeight: 700,
            fontVariantNumeric: 'tabular-nums',
            color: 'text.primary',
          }}
        >
          {formatted}
        </Typography>
        <Typography
          component="span"
          sx={{
            fontSize: '0.68rem',
            fontWeight: 600,
            letterSpacing: '0.06em',
            color: 'text.muted',
          }}
        >
          {unit}
        </Typography>
      </Box>
      {metric.achievedDate && (
        <Typography
          variant="caption"
          sx={{
            display: 'block',
            color: 'text.muted',
            fontVariantNumeric: 'tabular-nums',
          }}
        >
          {metric.achievedDate}
        </Typography>
      )}
    </Box>
  )

  if (!metric.activityId) {
    return content
  }

  return (
    <Box
      component={Link}
      to={`/activities/${encodeURIComponent(metric.activityId)}`}
      sx={{
        display: 'inline-block',
        textDecoration: 'none',
        borderRadius: '4px',
        '&:hover span:first-of-type': {
          color: 'primary.light',
        },
      }}
    >
      {content}
    </Box>
  )
}

export default function PersonalRecordsCard({
  records = [],
  loading,
  error,
  onRetry,
}) {
  return (
    <SectionCard>
      <Box
        sx={{
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 1,
          mb: 2.5,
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
            All-Time Bests
          </Typography>
          <Typography component="h2" variant="h5">
            Personal Records
          </Typography>
        </Box>
        {!loading && !error && records.length > 0 && (
          <Typography variant="caption" color="text.muted">
            Click any record to inspect the session
          </Typography>
        )}
      </Box>

      {loading && (
        <Stack spacing={1.5}>
          {[0, 1, 2].map((idx) => (
            <Skeleton key={idx} variant="rounded" height={48} />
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
          Unable to load personal records.
        </Alert>
      )}

      {!loading && !error && records.length === 0 && (
        <Typography variant="body2" color="text.secondary">
          No personal records yet. Log workouts to establish your benchmarks per
          activity type.
        </Typography>
      )}

      {!loading && !error && records.length > 0 && (
        <TableContainer>
          <Table size="small" aria-label="Personal records by activity type">
            <TableHead>
              <TableRow>
                <TableCell sx={{ color: 'text.muted', fontSize: '0.72rem', textTransform: 'uppercase', letterSpacing: '0.06em', fontWeight: 700 }}>
                  Discipline
                </TableCell>
                <TableCell align="right" sx={{ color: 'text.muted', fontSize: '0.72rem', textTransform: 'uppercase', letterSpacing: '0.06em', fontWeight: 700 }}>
                  Sessions
                </TableCell>
                <TableCell align="right" sx={{ color: 'text.muted', fontSize: '0.72rem', textTransform: 'uppercase', letterSpacing: '0.06em', fontWeight: 700 }}>
                  Longest Session
                </TableCell>
                <TableCell align="right" sx={{ color: 'text.muted', fontSize: '0.72rem', textTransform: 'uppercase', letterSpacing: '0.06em', fontWeight: 700 }}>
                  Highest Burn
                </TableCell>
                <TableCell align="right" sx={{ color: 'text.muted', fontSize: '0.72rem', textTransform: 'uppercase', letterSpacing: '0.06em', fontWeight: 700 }}>
                  Farthest Distance
                </TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {records.map((record) => (
                <TableRow
                  key={record.type}
                  sx={{
                    '&:last-child td': { borderBottom: 0 },
                    '&:hover': { bgcolor: 'rgba(255, 255, 255, 0.025)' },
                  }}
                >
                  <TableCell sx={{ py: 1.5 }}>
                    <Chip
                      label={formatActivityType(record.type)}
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
                  </TableCell>
                  <TableCell
                    align="right"
                    sx={{
                      py: 1.5,
                      fontWeight: 600,
                      fontVariantNumeric: 'tabular-nums',
                      color: 'text.secondary',
                    }}
                  >
                    {record.totalSessions}
                  </TableCell>
                  <TableCell align="right" sx={{ py: 1.5 }}>
                    <RecordValue metric={record.longestDuration} unit="MIN" />
                  </TableCell>
                  <TableCell align="right" sx={{ py: 1.5 }}>
                    <RecordValue metric={record.highestCalories} unit="KCAL" />
                  </TableCell>
                  <TableCell align="right" sx={{ py: 1.5 }}>
                    <RecordValue
                      metric={record.highestDistanceKm}
                      unit="KM"
                      decimals={2}
                    />
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      )}
    </SectionCard>
  )
}
