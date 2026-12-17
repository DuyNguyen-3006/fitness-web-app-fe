import assert from 'node:assert/strict'
import { test } from 'node:test'

import {
  classifyApiError,
  emitApiError,
  emitUnauthorized,
  subscribeApiError,
  subscribeUnauthorized,
} from './apiEvents.js'

test('classifyApiError maps 401, 403, 429, 5xx, network errors, and suppresses 400/404', () => {
  const unauth = classifyApiError({ response: { status: 401 } })
  assert.equal(unauth.isUnauthorized, true)
  assert.equal(unauth.shouldToast, true)
  assert.equal(unauth.severity, 'warning')

  const forbidden = classifyApiError({
    response: { status: 403 },
    apiMessage: 'Cannot edit system template',
  })
  assert.equal(forbidden.isUnauthorized, false)
  assert.equal(forbidden.shouldToast, true)
  assert.equal(forbidden.message, 'Cannot edit system template')

  const rateLimited = classifyApiError({ response: { status: 429 } })
  assert.equal(rateLimited.shouldToast, true)
  assert.equal(rateLimited.severity, 'warning')

  const serverErr = classifyApiError({ response: { status: 503 } })
  assert.equal(serverErr.shouldToast, true)
  assert.equal(serverErr.severity, 'error')

  const networkErr = classifyApiError({ message: 'Network Error' })
  assert.equal(networkErr.status, null)
  assert.equal(networkErr.shouldToast, true)

  const badReq = classifyApiError({
    response: { status: 400 },
    apiMessage: 'Duration must be positive',
  })
  assert.equal(badReq.shouldToast, false)

  const notFound = classifyApiError({ response: { status: 404 } })
  assert.equal(notFound.shouldToast, false)

  const suppressed = classifyApiError({
    response: { status: 500 },
    config: { suppressGlobalErrorToast: true },
  })
  assert.equal(suppressed.shouldToast, false)
})

test('subscribeApiError and subscribeUnauthorized deliver events and unsubscribe cleanly', () => {
  const errors = []
  const unauths = []
  const unsubErr = subscribeApiError((e) => errors.push(e))
  const unsubUnauth = subscribeUnauthorized((e) => unauths.push(e))

  emitApiError({ message: 'Server down', severity: 'error' })
  emitUnauthorized({ status: 401 })

  assert.equal(errors.length, 1)
  assert.equal(errors[0].message, 'Server down')
  assert.equal(unauths.length, 1)

  unsubErr()
  unsubUnauth()

  emitApiError({ message: 'Ignored' })
  emitUnauthorized({ status: 401 })

  assert.equal(errors.length, 1)
  assert.equal(unauths.length, 1)
})
