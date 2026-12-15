import assert from 'node:assert/strict'
import test from 'node:test'
import { configureStore } from '@reduxjs/toolkit'
import reducer, { setCredentials, logout } from './authSlice.js'

test('auth credentials replace old identity and logout clears state', () => {
  const store = configureStore({ reducer: { auth: reducer } })
  const initial = store.getState()
  store.dispatch(setCredentials({ token: 'test-token', user: { sub: 'user-1' } }))
  assert.deepEqual(store.getState().auth, { token: 'test-token', user: { sub: 'user-1' }, userId: 'user-1' })
  store.dispatch(setCredentials({ token: 'new-token', userId: 'user-2' }))
  assert.deepEqual(store.getState().auth, { token: 'new-token', user: null, userId: 'user-2' })
  store.dispatch(logout())
  assert.deepEqual(store.getState(), initial)
  assert.equal(initial.auth.token, null)
})
