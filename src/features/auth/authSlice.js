import { createSlice } from '@reduxjs/toolkit'

// AuthProvider restores its session; Redux mirrors the current provider values.
const initialState = { user: null, token: null, userId: null }

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    setCredentials(state, action) {
      const { user, token, userId } = action.payload
      state.user = user ?? null
      state.token = token ?? null
      state.userId = userId ?? user?.sub ?? null
    },
    logout() {
      return initialState
    },
  },
})

export const { setCredentials, logout } = authSlice.actions
export default authSlice.reducer
