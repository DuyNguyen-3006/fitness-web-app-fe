import { Box, Button, Typography } from '@mui/material'
import { Link, Outlet } from 'react-router'
import { DISPLAY_FONT } from '@/app/theme.js'
import BrandMark from '@/shared/ui/BrandMark.jsx'

export default function MainLayout({ onLogout }) {
  return (
    <Box
      sx={{
        minHeight: '100dvh',
        bgcolor: 'background.default',
        display: 'flex',
        flexDirection: 'column',
      }}
    >
      <Box
        component="header"
        sx={{
          position: 'sticky',
          top: 0,
          zIndex: 10,
          bgcolor: 'rgba(11, 12, 14, 0.92)',
          borderBottom: '1px solid',
          borderColor: 'divider',
        }}
      >
        <Box
          sx={{
            maxWidth: 1120,
            mx: 'auto',
            width: '100%',
            height: 64,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            px: { xs: 2, sm: 3 },
          }}
        >
          <Box
            component={Link}
            to="/activities"
            sx={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 1.25,
              textDecoration: 'none',
              color: 'text.primary',
            }}
          >
            <BrandMark size={22} />
            <Typography
              component="span"
              sx={{
                fontFamily: DISPLAY_FONT,
                fontWeight: 800,
                fontSize: '1.25rem',
                letterSpacing: '0.06em',
                textTransform: 'uppercase',
                lineHeight: 1,
              }}
            >
              Fitness Tracker
            </Typography>
          </Box>

          <Button
            onClick={onLogout}
            variant="outlined"
            color="inherit"
            size="small"
            sx={{ color: 'text.secondary' }}
          >
            Log out
          </Button>
        </Box>
      </Box>

      <Box
        component="main"
        sx={{
          width: '100%',
          maxWidth: 1120,
          mx: 'auto',
          flex: 1,
          px: { xs: 2, sm: 3 },
          py: { xs: 3, sm: 4 },
        }}
      >
        <Outlet />
      </Box>
    </Box>
  )
}
