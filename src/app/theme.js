import { createTheme } from '@mui/material/styles'

export const DISPLAY_FONT = "'Barlow Condensed', sans-serif"
export const BODY_FONT =
  "'Plus Jakarta Sans', -apple-system, BlinkMacSystemFont, sans-serif"

export const appTheme = createTheme({
  palette: {
    mode: 'dark',
    primary: {
      main: '#E02438',
      dark: '#BD1B2D',
      light: '#F25566',
      contrastText: '#FFFFFF',
    },
    background: {
      default: '#0B0C0E',
      paper: '#131519',
    },
    text: {
      primary: '#F4F5F7',
      secondary: '#969CA8',
      muted: '#6B717E',
    },
    divider: 'rgba(255, 255, 255, 0.08)',
    warning: {
      main: '#E5A93B',
    },
    info: {
      main: '#7C98B6',
    },
    error: {
      main: '#F25566',
    },
    success: {
      main: '#34C77B',
    },
  },
  shape: {
    borderRadius: 8,
  },
  typography: {
    fontFamily: BODY_FONT,
    h1: {
      fontFamily: DISPLAY_FONT,
      fontWeight: 800,
      letterSpacing: '0.02em',
      lineHeight: 1.02,
    },
    h2: {
      fontFamily: DISPLAY_FONT,
      fontWeight: 700,
      letterSpacing: '0.02em',
      lineHeight: 1.05,
    },
    h3: {
      fontFamily: DISPLAY_FONT,
      fontWeight: 700,
      letterSpacing: '0.02em',
      lineHeight: 1.05,
    },
    h4: {
      fontFamily: DISPLAY_FONT,
      fontWeight: 700,
      letterSpacing: '0.02em',
      lineHeight: 1.08,
    },
    h5: {
      fontFamily: BODY_FONT,
      fontWeight: 700,
      letterSpacing: '-0.01em',
    },
    h6: {
      fontFamily: BODY_FONT,
      fontWeight: 600,
      letterSpacing: '-0.01em',
    },
    body1: {
      fontFamily: BODY_FONT,
      lineHeight: 1.6,
    },
    body2: {
      fontFamily: BODY_FONT,
      lineHeight: 1.55,
    },
    button: {
      fontFamily: BODY_FONT,
      fontWeight: 600,
      textTransform: 'none',
    },
  },
  components: {
    MuiCssBaseline: {
      styleOverrides: {
        'html, body, #root': {
          minHeight: '100dvh',
          width: '100%',
        },
        body: {
          margin: 0,
          minWidth: 320,
          backgroundColor: '#0B0C0E',
          color: '#F4F5F7',
          colorScheme: 'dark',
          WebkitFontSmoothing: 'antialiased',
          MozOsxFontSmoothing: 'grayscale',
        },
        '@media (prefers-reduced-motion: reduce)': {
          '*, *::before, *::after': {
            animationDuration: '0.01ms !important',
            animationIterationCount: '1 !important',
            transitionDuration: '0.01ms !important',
            scrollBehavior: 'auto !important',
          },
        },
      },
    },
    MuiPaper: {
      styleOverrides: {
        root: {
          backgroundImage: 'none',
        },
      },
    },
    MuiCard: {
      styleOverrides: {
        root: {
          backgroundColor: '#131519',
          borderColor: 'rgba(255, 255, 255, 0.08)',
          borderRadius: 8,
        },
      },
    },
    MuiButton: {
      styleOverrides: {
        root: {
          borderRadius: 6,
          fontWeight: 600,
          textTransform: 'none',
          transition:
            'background-color 150ms ease, border-color 150ms ease, color 150ms ease, transform 150ms ease',
        },
        containedPrimary: {
          backgroundColor: '#E02438',
          color: '#FFFFFF',
          boxShadow: 'none',
          '&:hover': {
            backgroundColor: '#BD1B2D',
            boxShadow: 'none',
          },
        },
        outlined: {
          borderColor: 'rgba(255, 255, 255, 0.14)',
          '&:hover': {
            borderColor: 'rgba(255, 255, 255, 0.28)',
            backgroundColor: 'rgba(255, 255, 255, 0.04)',
          },
        },
      },
    },
    MuiOutlinedInput: {
      styleOverrides: {
        root: {
          backgroundColor: '#1B1E24',
          borderRadius: 6,
          transition: 'border-color 150ms ease, box-shadow 150ms ease',
          '&:hover .MuiOutlinedInput-notchedOutline': {
            borderColor: 'rgba(255, 255, 255, 0.24)',
          },
          '&.Mui-focused': {
            boxShadow: '0 0 0 3px rgba(224, 36, 56, 0.22)',
          },
          '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
            borderColor: '#E02438',
            borderWidth: 1,
          },
        },
        notchedOutline: {
          borderColor: 'rgba(255, 255, 255, 0.12)',
        },
      },
    },
    MuiInputLabel: {
      styleOverrides: {
        root: {
          color: '#969CA8',
          '&.Mui-focused': {
            color: '#F25566',
          },
        },
      },
    },
    MuiSelect: {
      styleOverrides: {
        icon: {
          color: '#969CA8',
        },
      },
    },
    MuiMenuItem: {
      styleOverrides: {
        root: {
          '&.Mui-selected': {
            backgroundColor: 'rgba(224, 36, 56, 0.16)',
          },
          '&.Mui-selected:hover': {
            backgroundColor: 'rgba(224, 36, 56, 0.24)',
          },
        },
      },
    },
    MuiDivider: {
      styleOverrides: {
        root: {
          borderColor: 'rgba(255, 255, 255, 0.08)',
        },
      },
    },
    MuiAlert: {
      styleOverrides: {
        root: {
          borderRadius: 6,
        },
      },
    },
    MuiSkeleton: {
      styleOverrides: {
        root: {
          backgroundColor: 'rgba(255, 255, 255, 0.06)',
        },
      },
    },
  },
})
