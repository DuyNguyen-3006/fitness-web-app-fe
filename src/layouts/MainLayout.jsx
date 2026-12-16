import { Box, Button, Stack, Typography } from '@mui/material'
import { Link, NavLink, Outlet } from 'react-router'
import { DISPLAY_FONT } from '@/app/theme.js'
import NotificationBell from '@/features/notifications/components/NotificationBell.jsx'
import BrandMark from '@/shared/ui/BrandMark.jsx'

const NAV_ITEMS = [{ to: '/activities', label: 'Activities' }]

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
            gap: 2,
            px: { xs: 2, sm: 3 },
          }}
        >
          <Box sx={{ display: 'flex', alignItems: 'center', gap: { xs: 2, sm: 4 } }}>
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

            <Box
              component="nav"
              aria-label="Primary navigation"
              sx={{ display: 'flex', alignItems: 'center', gap: 0.75 }}
            >
              {NAV_ITEMS.map((item) => (
                <Box
                  key={item.to}
                  component={NavLink}
                  to={item.to}
                  sx={{
                    px: 1.5,
                    py: 0.75,
                    borderRadius: '6px',
                    textDecoration: 'none',
                    fontSize: '0.85rem',
                    fontWeight: 600,
                    color: 'text.secondary',
                    border: '1px solid transparent',
                    transition:
                      'color 150ms ease, background-color 150ms ease, border-color 150ms ease',
                    '&:hover': {
                      color: 'text.primary',
                      bgcolor: 'rgba(255, 255, 255, 0.04)',
                    },
                    '&.active': {
                      color: 'text.primary',
                      bgcolor: 'rgba(224, 36, 56, 0.12)',
                      borderColor: 'rgba(224, 36, 56, 0.32)',
                    },
                  }}
                >
                  {item.label}
                </Box>
              ))}
            </Box>
          </Box>

          <Stack direction="row" spacing={1.25} alignItems="center">
            <NotificationBell />
            <Button
              onClick={onLogout}
              variant="outlined"
              color="inherit"
              size="small"
              sx={{ color: 'text.secondary' }}
            >
              Log out
            </Button>
          </Stack>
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
