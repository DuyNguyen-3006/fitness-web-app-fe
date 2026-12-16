import assert from 'node:assert/strict'
import { beforeEach, test } from 'node:test'
import axios from 'axios'

const values = new Map()
const requests = []
let nextResponse = { status: 200, statusText: 'OK', headers: {}, data: {} }
let nextError = null

Object.defineProperty(globalThis, 'localStorage', {
  configurable: true,
  value: { getItem: (key) => values.get(key) ?? null },
})

const originalAdapter = axios.defaults.adapter
axios.defaults.adapter = async (config) => {
  requests.push(config)
  if (nextError) {
    const err = nextError
    nextError = null
    throw err
  }
  return { ...nextResponse, config }
}
const {
  default: api,
  addActivity,
  extractActivitiesPage,
  getActivities,
  getActivityDetail,
  getActivityRecommendation,
  getNotifications,
  markAllNotificationsRead,
  markNotificationRead,
  unwrapApiResponse,
} = await import('./apiConfig.js')
axios.defaults.adapter = originalAdapter

beforeEach(() => {
  values.clear()
  requests.length = 0
  nextResponse = { status: 200, statusText: 'OK', headers: {}, data: {} }
  nextError = null
})

test('activity POST sends the bearer token, identity and body to the gateway', async () => {
  values.set('token', 'access-token')
  values.set('userId', 'keycloak-user')
  const activity = { userId: 'keycloak-user', type: 'RUNNING', duration: 20 }

  await addActivity(activity)

  const request = requests[0]
  assert.equal(request.baseURL, 'http://localhost:8080/api')
  assert.equal(request.url, '/activities')
  assert.equal(request.method, 'post')
  assert.equal(request.headers.get('Authorization'), 'Bearer access-token')
  assert.equal(request.headers.get('X-User-ID'), 'keycloak-user')
  assert.deepEqual(JSON.parse(request.data), activity)
})

test('each request uses the current token after OAuth refresh', async () => {
  values.set('token', 'first-token')
  values.set('userId', 'keycloak-user')
  await getActivities()
  values.set('token', 'refreshed-token')
  await getActivityRecommendation('activity-1')

  assert.equal(requests[0].url, '/activities')
  assert.equal(requests[0].headers.get('X-User-ID'), 'keycloak-user')
  assert.equal(requests[0].headers.get('Authorization'), 'Bearer first-token')
  assert.equal(requests[1].url, '/recommendations/activity/activity-1')
  assert.equal(requests[1].headers.get('Authorization'), 'Bearer refreshed-token')
})

test('activity details and recommendation use separate endpoints with the same activity ID', async () => {
  values.set('token', 'access-token')
  values.set('userId', 'keycloak-user')

  await Promise.all([getActivityDetail('activity-1'), getActivityRecommendation('activity-1')])

  assert.deepEqual(
    requests.map((request) => request.url),
    ['/activities/activity-1', '/recommendations/activity/activity-1'],
  )
  for (const request of requests) {
    assert.equal(request.headers.get('Authorization'), 'Bearer access-token')
    assert.equal(request.headers.get('X-User-ID'), 'keycloak-user')
  }
})

test('requests after logout do not reuse the previous credentials', async () => {
  values.set('token', 'previous-token')
  values.set('userId', 'previous-user')
  await getActivities()
  values.clear()
  await addActivity({ type: 'WALKING', duration: 10 })

  assert.equal(requests[1].headers.get('Authorization'), undefined)
  assert.equal(requests[1].headers.get('X-User-ID'), undefined)
})

test('response interceptor unwraps ApiResponse envelope and preserves raw payloads', async () => {
  nextResponse = {
    status: 200,
    statusText: 'OK',
    headers: {},
    data: {
      success: true,
      message: 'OK',
      data: {
        content: [{ id: 'act-1', type: 'RUNNING', duration: 30 }],
        page: 0,
        size: 20,
        totalElements: 1,
        totalPages: 1,
        hasNext: false,
        hasPrevious: false,
      },
    },
  }

  const res = await getActivities({ page: 0, size: 20 })
  assert.equal(res.envelope.success, true)
  assert.equal(res.data.content.length, 1)
  assert.equal(res.data.content[0].id, 'act-1')
  assert.deepEqual(requests[0].params, { page: 0, size: 20 })

  assert.throws(
    () => unwrapApiResponse({ success: false, message: 'Bad request', data: null }),
    (err) => err.apiMessage === 'Bad request',
  )
  assert.throws(
    () => unwrapApiResponse({ success: false, message: '' }),
    (err) => err.apiMessage === 'Request failed',
  )
  assert.equal(unwrapApiResponse({ success: true, message: 'Deleted' }), null)
  assert.deepEqual(unwrapApiResponse({ raw: 123 }), { raw: 123 })
})

test('response interceptor bypasses envelope unwrapping for text/blob downloads', async () => {
  nextResponse = {
    status: 200,
    statusText: 'OK',
    headers: {},
    data: 'id,type,duration\n1,RUNNING,30',
  }

  const res = await api.get('/activities/export', { responseType: 'text' })
  assert.equal(res.data, 'id,type,duration\n1,RUNNING,30')
})

test('error interceptor exposes server ApiResponse message as error.apiMessage', async () => {
  const axiosError = new Error('Request failed with status code 400')
  axiosError.response = {
    status: 400,
    data: { success: false, message: 'Duration must be positive', data: null },
  }
  nextError = axiosError

  await assert.rejects(
    () => addActivity({ type: 'RUNNING', duration: 0 }),
    (err) => err.apiMessage === 'Duration must be positive' && err.response.status === 400,
  )
})

test('extractActivitiesPage normalizes paginated responses, legacy arrays, and null inputs', () => {
  const fromPage = extractActivitiesPage({
    content: [{ id: '1' }, { id: '2' }],
    page: 1,
    size: 2,
    totalElements: 5,
    totalPages: 3,
    hasNext: true,
    hasPrevious: true,
  })
  assert.equal(fromPage.items.length, 2)
  assert.equal(fromPage.totalElements, 5)
  assert.equal(fromPage.hasNext, true)

  const fromArray = extractActivitiesPage([{ id: 'legacy-1' }])
  assert.equal(fromArray.items.length, 1)
  assert.equal(fromArray.totalElements, 1)
  assert.equal(fromArray.hasNext, false)

  const fromEmpty = extractActivitiesPage(null)
  assert.deepEqual(fromEmpty.items, [])
  assert.equal(fromEmpty.totalElements, 0)
})

test('notification APIs send expected routes, methods, params, and auth headers', async () => {
  values.set('token', 'notif-token')
  values.set('userId', 'user-42')
  nextResponse = {
    status: 200,
    statusText: 'OK',
    headers: {},
    data: {
      success: true,
      message: 'OK',
      data: { unreadCount: 2, notifications: [{ id: 'n-1', read: false }] },
    },
  }

  const listRes = await getNotifications(true)
  assert.equal(listRes.data.unreadCount, 2)
  assert.equal(requests[0].method, 'get')
  assert.equal(requests[0].url, '/notifications')
  assert.deepEqual(requests[0].params, { unreadOnly: true })
  assert.equal(requests[0].headers.get('Authorization'), 'Bearer notif-token')
  assert.equal(requests[0].headers.get('X-User-ID'), 'user-42')

  await markNotificationRead('n-1')
  assert.equal(requests[1].method, 'patch')
  assert.equal(requests[1].url, '/notifications/n-1/read')

  await markAllNotificationsRead()
  assert.equal(requests[2].method, 'patch')
  assert.equal(requests[2].url, '/notifications/read-all')

  await getNotifications()
  assert.deepEqual(requests[3].params, { unreadOnly: false })
})
