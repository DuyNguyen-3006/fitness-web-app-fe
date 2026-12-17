import { lazy, useContext, useEffect, useRef } from 'react'
import { useDispatch } from 'react-redux'
import { AuthContext } from 'react-oauth2-code-pkce'
import Alert from '@mui/material/Alert'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Stack from '@mui/material/Stack'
import Typography from '@mui/material/Typography'
import {
  BrowserRouter as Router,
  Navigate,
  Route,
  Routes,
} from 'react-router'

import { DISPLAY_FONT } from '@/app/theme.js'
import { logout, setCredentials } from '@/features/auth/authSlice.js'
import MainLayout from '@/layouts/MainLayout.jsx'
import { subscribeUnauthorized } from '@/shared/api/apiEvents.js'
import BrandMark from '@/shared/ui/BrandMark.jsx'
import SectionCard from '@/shared/ui/SectionCard.jsx'

const DashboardPage = lazy(() => import('@/pages/DashboardPage.jsx'))
const ActivitiesPage = lazy(() => import('@/pages/ActivitiesPage.jsx'))
const ActivityDetailPage = lazy(() => import('@/pages/ActivityDetailPage.jsx'))
const TemplatesPage = lazy(() => import('@/pages/TemplatesPage.jsx'))
const GoalsPage = lazy(() => import('@/pages/GoalsPage.jsx'))
const ProfilePage = lazy(() => import('@/pages/ProfilePage.jsx'))

function App() {
  const { token, tokenData, logIn, logOut, error, loginInProgress } =
    useContext(AuthContext)

  const dispatch = useDispatch()
  const unauthorizedHandledRef = useRef(false)

  useEffect(() => {
    unauthorizedHandledRef.current = false
    if (token) {
      localStorage.setItem('token', token)
      if (tokenData?.sub) {
        localStorage.setItem('userId', tokenData.sub)
      }

      dispatch(setCredentials({ token, user: tokenData }))
    } else {
      localStorage.removeItem('token')
      localStorage.removeItem('userId')
      dispatch(logout())
    }
  }, [token, tokenData, dispatch])

  useEffect(() => {
    if (!token) return undefined
    return subscribeUnauthorized(() => {
      if (unauthorizedHandledRef.current) return
      unauthorizedHandledRef.current = true
      localStorage.removeItem('token')
      localStorage.removeItem('userId')
      dispatch(logout())
      try {
        logOut()
      } catch (err) {
        console.error('Failed to trigger OAuth logout on 401:', err)
      }
    })
  }, [token, dispatch, logOut])

  return (
    <Router>
      {error && (
        <Alert severity="error" role="alert">
          {error}
        </Alert>
      )}

      {!token ? (
        <Box
          sx={{
            minHeight: '100dvh',
            display: 'grid',
            placeItems: 'center',
            px: 2,
            bgcolor: 'background.default',
            backgroundImage:
              'linear-gradient(to right, rgba(255, 255, 255, 0.025) 1px, transparent 1px), linear-gradient(to bottom, rgba(255, 255, 255, 0.025) 1px, transparent 1px)',
            backgroundSize: '48px 48px',
          }}
        >
          <SectionCard accent sx={{ width: '100%', maxWidth: 440, p: { xs: 3, sm: 4 } }}>
            <Stack spacing={3}>
              <Box sx={{ display: 'inline-flex', alignItems: 'center', gap: 1.25 }}>
                <BrandMark size={24} />
                <Typography
                  sx={{
                    fontFamily: DISPLAY_FONT,
                    fontWeight: 800,
                    fontSize: '0.95rem',
                    letterSpacing: '0.12em',
                    textTransform: 'uppercase',
                    color: 'text.secondary',
                  }}
                >
                  Fitness Tracker
                </Typography>
              </Box>

              <Box>
                <Typography
                  component="h1"
                  sx={{
                    fontFamily: DISPLAY_FONT,
                    fontWeight: 800,
                    fontSize: { xs: '2.5rem', sm: '3rem' },
                    lineHeight: 0.98,
                    letterSpacing: '0.02em',
                    textTransform: 'uppercase',
                    color: 'text.primary',
                  }}
                >
                  Track every session.
                </Typography>
                <Typography color="text.secondary" sx={{ mt: 1.5, lineHeight: 1.6 }}>
                  Log daily workouts, monitor training volume, and review AI coaching feedback.
                </Typography>
              </Box>

              <Button
                variant="contained"
                size="large"
                fullWidth
                onClick={() => logIn()}
                disabled={loginInProgress}
                sx={{ py: 1.35 }}
              >
                {loginInProgress ? 'Signing in...' : 'Sign in to continue'}
              </Button>
            </Stack>
          </SectionCard>
        </Box>
      ) : (
        <Routes>
          <Route element={<MainLayout onLogout={() => logOut()} />}>
            <Route path="/" element={<Navigate to="/dashboard" replace />} />
            <Route path="/dashboard" element={<DashboardPage />} />
            <Route path="/activities" element={<ActivitiesPage />} />
            <Route path="/activities/:id" element={<ActivityDetailPage />} />
            <Route path="/templates" element={<TemplatesPage />} />
            <Route path="/goals" element={<GoalsPage />} />
            <Route path="/profile" element={<ProfilePage />} />
            <Route path="*" element={<Navigate to="/dashboard" replace />} />
          </Route>
        </Routes>
      )}
    </Router>
  )
}

export default App
