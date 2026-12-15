import { Box, Skeleton, Typography } from '@mui/material'
import { DISPLAY_FONT } from '@/app/theme.js'

export default function MetricTile({
  label,
  value,
  unit,
  accent = false,
  loading = false,
}) {
  return (
    <Box
      sx={{
        bgcolor: 'background.paper',
        border: '1px solid',
        borderColor: 'divider',
        borderRadius: '8px',
        px: 2.5,
        py: 2,
        ...(accent && {
          borderTop: '2px solid',
          borderTopColor: 'primary.main',
        }),
      }}
    >
      <Typography
        sx={{
          fontSize: '0.72rem',
          fontWeight: 600,
          letterSpacing: '0.08em',
          textTransform: 'uppercase',
          color: 'text.secondary',
          mb: 0.75,
        }}
      >
        {label}
      </Typography>

      {loading ? (
        <Skeleton variant="text" width="60%" height={38} />
      ) : (
        <Box sx={{ display: 'flex', alignItems: 'baseline', gap: 0.75 }}>
          <Typography
            component="span"
            sx={{
              fontFamily: DISPLAY_FONT,
              fontSize: { xs: '1.85rem', sm: '2.15rem' },
              fontWeight: 700,
              lineHeight: 1.05,
              fontVariantNumeric: 'tabular-nums',
              color: accent ? 'primary.light' : 'text.primary',
            }}
          >
            {value}
          </Typography>
          {unit && (
            <Typography
              component="span"
              sx={{
                fontSize: '0.72rem',
                fontWeight: 600,
                letterSpacing: '0.08em',
                textTransform: 'uppercase',
                color: 'text.muted',
              }}
            >
              {unit}
            </Typography>
          )}
        </Box>
      )}
    </Box>
  )
}
