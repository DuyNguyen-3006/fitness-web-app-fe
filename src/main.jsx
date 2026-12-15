import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { Provider } from 'react-redux'
import { AuthProvider } from 'react-oauth2-code-pkce'
import { CssBaseline, ThemeProvider } from '@mui/material'
import { store } from '@/app/store.js'
import { appTheme } from '@/app/theme.js'
import App from '@/app/App.jsx'
import { authConfig } from '@/features/auth/authConfig.js'

const root = createRoot(document.getElementById('root'))

root.render(
  <StrictMode>
    <ThemeProvider theme={appTheme}>
      <CssBaseline />
      <AuthProvider authConfig={authConfig}>
        <Provider store={store}>
          <App />
        </Provider>
      </AuthProvider>
    </ThemeProvider>
  </StrictMode>,
)
