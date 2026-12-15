import { Box, Button, Typography } from '@mui/material'
import { Link } from 'react-router'
import { DISPLAY_FONT } from '@/app/theme.js'

export default function PageHeader({
  title,
  subtitle,
  action,
  backTo,
  backLabel = 'Back',
}) {
  return (
    <Box
      sx={{
        display: 'flex',
        flexDirection: { xs: 'column', sm: 'row' },
        alignItems: { xs: 'flex-start', sm: 'flex-end' },
        justifyContent: 'space-between',
        gap: 2,
      }}
    >
      <Box>
        {backTo && (
          <Button
            component={Link}
            to={backTo}
            size="small"
            color="inherit"
            sx={{
              mb: 1,
              px: 0,
              minWidth: 0,
              color: 'text.secondary',
              '&:hover': {
                color: 'primary.light',
                bgcolor: 'transparent',
              },
            }}
          >
            ← {backLabel}
          </Button>
        )}
        <Typography
          component="h1"
          variant="h3"
          sx={{
            fontFamily: DISPLAY_FONT,
            fontWeight: 800,
            textTransform: 'uppercase',
            letterSpacing: '0.02em',
            lineHeight: 1.05,
          }}
        >
          {title}
        </Typography>
        {subtitle && (
          <Typography color="text.secondary" sx={{ mt: 0.75 }}>
            {subtitle}
          </Typography>
        )}
      </Box>
      {action && <Box sx={{ flexShrink: 0 }}>{action}</Box>}
    </Box>
  )
}
