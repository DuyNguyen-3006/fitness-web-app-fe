import { Component } from 'react'
import { Box, Button, Stack, Typography } from '@mui/material'

import { DISPLAY_FONT } from '@/app/theme.js'
import BrandMark from '@/shared/ui/BrandMark.jsx'
import SectionCard from '@/shared/ui/SectionCard.jsx'

export default class AppErrorBoundary extends Component {
  constructor(props) {
    super(props)
    this.state = { hasError: false }
  }

  static getDerivedStateFromError() {
    return { hasError: true }
  }

  componentDidCatch(error, info) {
    console.error('Unhandled application error:', error, info?.componentStack)
  }

  handleReset = () => {
    this.setState({ hasError: false })
  }

  handleReload = () => {
    window.location.reload()
  }

  render() {
    if (!this.state.hasError) {
      return this.props.children
    }

    return (
      <Box
        role="alert"
        sx={{
          minHeight: '100dvh',
          display: 'grid',
          placeItems: 'center',
          px: 2,
          bgcolor: 'background.default',
        }}
      >
        <SectionCard accent sx={{ width: '100%', maxWidth: 460, p: { xs: 3, sm: 4 } }}>
          <Stack spacing={2.5}>
            <Box sx={{ display: 'inline-flex', alignItems: 'center', gap: 1.25 }}>
              <BrandMark size={22} />
              <Typography
                sx={{
                  fontFamily: DISPLAY_FONT,
                  fontWeight: 800,
                  fontSize: '0.9rem',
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
                  fontSize: '2rem',
                  textTransform: 'uppercase',
                  letterSpacing: '0.02em',
                  color: 'text.primary',
                }}
              >
                Something went wrong
              </Typography>
              <Typography
                variant="body2"
                color="text.secondary"
                sx={{ mt: 1, lineHeight: 1.6 }}
              >
                An unexpected error interrupted this screen. Your workout data is
                safe on the server — try recovering or reload the app.
              </Typography>
            </Box>

            <Stack direction="row" spacing={1.25}>
              <Button variant="contained" onClick={this.handleReset}>
                Try again
              </Button>
              <Button
                variant="outlined"
                color="inherit"
                onClick={this.handleReload}
                sx={{ color: 'text.secondary' }}
              >
                Reload app
              </Button>
            </Stack>
          </Stack>
        </SectionCard>
      </Box>
    )
  }
}
