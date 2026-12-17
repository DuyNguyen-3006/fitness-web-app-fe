import { Suspense } from 'react'
import { Box, Button, Grid, Skeleton, Stack, Typography } from '@mui/material'
import { Link, NavLink, Outlet } from 'react-router'
import { DISPLAY_FONT } from '@/app/theme.js'
import NotificationBell from '@/features/notifications/components/NotificationBell.jsx'
import BrandMark from '@/shared/ui/BrandMark.jsx'

const NAV_ITEMS = [
  { to: '/dashboard', label: 'Dashboard' },
  { to: '/activities', label: 'Activities' },
  { to: '/templates', label: 'Templates' },
  { to: '/goals', label: 'Goals' },
  { to: '/profile', label: 'Profile' },
]

function NavLinks({ compact = false }) {
  return NAV_ITEMS.map((item) => (
    <Box
      key={item.to}
      component={NavLink}
      to={item.to}
      sx={{
        px: compact ? 1.25 : 1.5,
        py: compact ? 0.55 : 0.75,
        borderRadius: '6px',
        textDecoration: 'none',
        fontSize: compact ? '0.8rem' : '0.85rem',
        fontWeight: 600,
        whiteSpace: 'nowrap',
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
  ))
}

function RouteSkeleton() {
  return (
    <Stack spacing={3}>
      <Skeleton variant="text" width={260} height={44} />
      <Grid container spacing={2}>
        {[0, 1, 2, 3].map((idx) => (
          <Grid key={idx} size={{ xs: 12, sm: 6, md: 3 }}>
            <Skeleton variant="rounded" height={96} />
          </Grid>
        ))}
      </Grid>
      <Skeleton variant="rounded" height={240} />
    </Stack>
  )
}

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
          bgcolor: 'rgba(11, 12, 14, 0.94)',
          borderBottom: '1px solid',
          borderColor: 'divider',
        }}
      >
        <Box
          sx={{
            maxWidth: 1120,
            mx: 'auto',
            width: '100%',
            minHeight: 64,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 1.5,
            px: { xs: 2, sm: 3 },
          }}
        >
          <Box sx={{ display: 'flex', alignItems: 'center', gap: { md: 4 }, minWidth: 0 }}>
            <Box
              component={Link}
              to="/dashboard"
              sx={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 1.25,
                textDecoration: 'none',
                color: 'text.primary',
                minWidth: 0,
              }}
            >
              <BrandMark size={22} />
              <Typography
                component="span"
                noWrap
                sx={{
                  fontFamily: DISPLAY_FONT,
                  fontWeight: 800,
                  fontSize: { xs: '1.1rem', sm: '1.25rem' },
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
              sx={{
                display: { xs: 'none', md: 'flex' },
                alignItems: 'center',
                gap: 0.75,
              }}
            >
              <NavLinks />
            </Box>
          </Box>

          <Stack direction="row" spacing={1} alignItems="center" sx={{ flexShrink: 0 }}>
            <NotificationBell />
            <Button
              onClick={onLogout}
              variant="outlined"
              color="inherit"
              size="small"
              sx={{ color: 'text.secondary', whiteSpace: 'nowrap' }}
            >
              Log out
            </Button>
          </Stack>
        </Box>

        <Box
          component="nav"
          aria-label="Mobile navigation"
          sx={{
            display: { xs: 'flex', md: 'none' },
            alignItems: 'center',
            gap: 0.75,
            overflowX: 'auto',
            px: 2,
            py: 1,
            borderTop: '1px solid',
            borderColor: 'divider',
          }}
        >
          <NavLinks compact />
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
        <Suspense fallback={<RouteSkeleton />}>
          <Outlet />
        </Suspense>
      </Box>
    </Box>
  )
}
