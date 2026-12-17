import assert from 'node:assert/strict'
import { beforeEach, test } from 'node:test'
import axios from 'axios'
import { subscribeApiError, subscribeUnauthorized } from './apiEvents.js'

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
  createGoal,
  createTemplate,
  deleteActivity,
  deleteBodyMetric,
  deleteGoal,
  deleteTemplate,
  exportActivitiesCsv,
  extractActivitiesPage,
  getAchievements,
  getActivities,
  getActivityDetail,
  getActivityPersonalRecords,
  getActivityRecommendation,
  getActivityStatsStreak,
  getActivityStatsSummary,
  getActivityStatsTimeseries,
  getBodyMetrics,
  getGoals,
  getGoalsCurrentProgress,
  getMyFitnessProfile,
  getNotifications,
  getTemplates,
  logBodyMetric,
  markAllNotificationsRead,
  markNotificationRead,
  startTemplateLog,
  unwrapApiResponse,
  updateActivity,
  updateGoal,
  updateTemplate,
  upsertMyFitnessProfile,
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

test('updateActivity, deleteActivity, and exportActivitiesCsv send expected methods, bodies, and response types', async () => {
  values.set('token', 'crud-token')
  values.set('userId', 'user-99')

  nextResponse = {
    status: 200,
    statusText: 'OK',
    headers: {},
    data: {
      success: true,
      message: 'Activity updated successfully',
      data: { id: 'act-1', type: 'CYCLING', duration: 45, caloriesBurned: 420 },
    },
  }
  const updated = await updateActivity('act-1', {
    type: 'CYCLING',
    duration: 45,
    caloriesBurned: 420,
  })
  assert.equal(requests[0].method, 'put')
  assert.equal(requests[0].url, '/activities/act-1')
  assert.equal(updated.data.type, 'CYCLING')

  nextResponse = {
    status: 200,
    statusText: 'OK',
    headers: {},
    data: {
      success: true,
      message: 'Activity deleted successfully',
    },
  }
  const deleted = await deleteActivity('act-1')
  assert.equal(requests[1].method, 'delete')
  assert.equal(requests[1].url, '/activities/act-1')
  assert.equal(deleted.data, null)

  const fakeBlob = new Blob(['id,type\nact-1,CYCLING\n'], { type: 'text/csv' })
  nextResponse = {
    status: 200,
    statusText: 'OK',
    headers: {},
    data: fakeBlob,
  }
  const csvRes = await exportActivitiesCsv({ type: 'CYCLING', keyword: 'hill' })
  assert.equal(requests[2].method, 'get')
  assert.equal(requests[2].url, '/activities/export')
  assert.equal(requests[2].responseType, 'blob')
  assert.deepEqual(requests[2].params, {
    format: 'csv',
    type: 'CYCLING',
    keyword: 'hill',
  })
  assert.equal(csvRes.data, fakeBlob)

  const blobError = new Error('Request failed with status code 400')
  blobError.response = {
    status: 400,
    data: new Blob(
      [JSON.stringify({ success: false, message: 'from date must not be after to date' })],
      { type: 'application/json' },
    ),
  }
  nextError = blobError
  await assert.rejects(
    () => exportActivitiesCsv({ from: '2026-12-20', to: '2026-12-10' }),
    (err) => err.apiMessage === 'from date must not be after to date' && err.response.status === 400,
  )
})

test('dashboard stats endpoints pass period, granularity, date range, and timezone params', async () => {
  values.set('token', 'stats-token')
  values.set('userId', 'user-7')

  nextResponse = {
    status: 200,
    statusText: 'OK',
    headers: {},
    data: {
      success: true,
      message: 'OK',
      data: { period: '30d', totalActivities: 12 },
    },
  }
  const summaryRes = await getActivityStatsSummary({
    period: '30d',
    timezone: 'Asia/Ho_Chi_Minh',
  })
  assert.equal(summaryRes.data.totalActivities, 12)
  assert.equal(requests[0].url, '/activities/stats/summary')
  assert.deepEqual(requests[0].params, {
    period: '30d',
    timezone: 'Asia/Ho_Chi_Minh',
  })

  await getActivityStatsTimeseries({
    granularity: 'weekly',
    from: '2026-10-01',
    to: '2026-12-16',
    timezone: 'Asia/Ho_Chi_Minh',
  })
  assert.equal(requests[1].url, '/activities/stats/timeseries')
  assert.deepEqual(requests[1].params, {
    granularity: 'weekly',
    from: '2026-10-01',
    to: '2026-12-16',
    timezone: 'Asia/Ho_Chi_Minh',
  })

  await getActivityStatsStreak({ timezone: 'Asia/Ho_Chi_Minh' })
  assert.equal(requests[2].url, '/activities/stats/streak')
  assert.deepEqual(requests[2].params, { timezone: 'Asia/Ho_Chi_Minh' })

  await getActivityPersonalRecords({ timezone: 'Asia/Ho_Chi_Minh' })
  assert.equal(requests[3].url, '/activities/stats/personal-records')
  assert.deepEqual(requests[3].params, { timezone: 'Asia/Ho_Chi_Minh' })

  await getActivityStatsSummary()
  assert.deepEqual(requests[4].params, { period: '30d' })

  await getActivityStatsTimeseries()
  assert.deepEqual(requests[5].params, { granularity: 'daily' })

  await getActivityStatsStreak()
  assert.deepEqual(requests[6].params, {})

  await getActivityPersonalRecords()
  assert.deepEqual(requests[7].params, {})
})

test('fitness profile and body metrics endpoints send expected routes, methods, and payloads', async () => {
  values.set('token', 'profile-token')
  values.set('userId', 'user-11')

  nextResponse = {
    status: 200,
    statusText: 'OK',
    headers: {},
    data: {
      success: true,
      message: 'OK',
      data: { id: 'fp-1', bmi: 23.7, tdee: 2540 },
    },
  }
  const profile = await getMyFitnessProfile()
  assert.equal(requests[0].method, 'get')
  assert.equal(requests[0].url, '/users/me/fitness-profile')
  assert.equal(profile.data.bmi, 23.7)

  await upsertMyFitnessProfile({ heightCm: 175, weightKg: 72.5 })
  assert.equal(requests[1].method, 'put')
  assert.equal(requests[1].url, '/users/me/fitness-profile')
  assert.deepEqual(JSON.parse(requests[1].data), { heightCm: 175, weightKg: 72.5 })

  nextResponse = {
    status: 200,
    statusText: 'OK',
    headers: {},
    data: { success: true, message: 'OK', data: [{ id: 'bm-1', weightKg: 72.5 }] },
  }
  const metrics = await getBodyMetrics({ from: '2026-12-01', to: '2026-12-17' })
  assert.equal(requests[2].method, 'get')
  assert.equal(requests[2].url, '/users/me/body-metrics')
  assert.deepEqual(requests[2].params, { from: '2026-12-01', to: '2026-12-17' })
  assert.equal(metrics.data.length, 1)

  await getBodyMetrics()
  assert.deepEqual(requests[3].params, {})

  await logBodyMetric({ weightKg: 72.0 })
  assert.equal(requests[4].method, 'post')
  assert.equal(requests[4].url, '/users/me/body-metrics')
  assert.deepEqual(JSON.parse(requests[4].data), { weightKg: 72.0 })

  nextResponse = {
    status: 200,
    statusText: 'OK',
    headers: {},
    data: { success: true, message: 'Body metric log deleted' },
  }
  const deleted = await deleteBodyMetric('bm-1')
  assert.equal(requests[5].method, 'delete')
  assert.equal(requests[5].url, '/users/me/body-metrics/bm-1')
  assert.equal(deleted.data, null)
})

test('goals, achievements, and templates endpoints send expected routes, methods, and payloads', async () => {
  values.set('token', 'gbt-token')
  values.set('userId', 'user-22')

  nextResponse = {
    status: 200,
    statusText: 'OK',
    headers: {},
    data: { success: true, message: 'OK', data: [] },
  }
  await getGoals(true)
  assert.equal(requests[0].url, '/goals')
  assert.deepEqual(requests[0].params, { activeOnly: true })

  await getGoalsCurrentProgress({ timezone: 'Asia/Ho_Chi_Minh' })
  assert.equal(requests[1].url, '/goals/current-progress')
  assert.deepEqual(requests[1].params, { timezone: 'Asia/Ho_Chi_Minh' })

  await createGoal({ period: 'WEEKLY', metric: 'SESSIONS', targetValue: 4 })
  assert.equal(requests[2].method, 'post')
  assert.equal(requests[2].url, '/goals')

  await updateGoal('g-1', { period: 'MONTHLY', metric: 'DURATION_MINUTES', targetValue: 600 })
  assert.equal(requests[3].method, 'put')
  assert.equal(requests[3].url, '/goals/g-1')

  await deleteGoal('g-1')
  assert.equal(requests[4].method, 'delete')
  assert.equal(requests[4].url, '/goals/g-1')

  await getAchievements({ timezone: 'Asia/Ho_Chi_Minh' })
  assert.equal(requests[5].url, '/achievements')
  assert.deepEqual(requests[5].params, { timezone: 'Asia/Ho_Chi_Minh' })

  await getTemplates({ scope: 'personal', type: 'RUNNING' })
  assert.equal(requests[6].url, '/templates')
  assert.deepEqual(requests[6].params, { scope: 'personal', type: 'RUNNING' })

  await createTemplate({ name: 'Tempo', type: 'RUNNING', defaultDuration: 30, estimatedCalories: 320 })
  assert.equal(requests[7].method, 'post')
  assert.equal(requests[7].url, '/templates')

  await updateTemplate('tpl-1', { name: 'Tempo 2', type: 'RUNNING', defaultDuration: 35, estimatedCalories: 360 })
  assert.equal(requests[8].method, 'put')
  assert.equal(requests[8].url, '/templates/tpl-1')

  await deleteTemplate('tpl-1')
  assert.equal(requests[9].method, 'delete')
  assert.equal(requests[9].url, '/templates/tpl-1')

  await startTemplateLog('tpl-1', { duration: 40 })
  assert.equal(requests[10].method, 'post')
  assert.equal(requests[10].url, '/templates/tpl-1/start-log')
  assert.deepEqual(JSON.parse(requests[10].data), { duration: 40 })

  await startTemplateLog('tpl-1', null)
  assert.equal(requests[11].method, 'post')
  assert.equal(requests[11].url, '/templates/tpl-1/start-log')
  assert.equal(requests[11].data, undefined)
})

test('response error interceptor emits unauthorized and global toast events unless suppressed', async () => {
  const toasts = []
  const unauths = []
  const unsubToast = subscribeApiError((ev) => toasts.push(ev))
  const unsubUnauth = subscribeUnauthorized((ev) => unauths.push(ev))

  try {
    const err401 = new Error('Unauthorized')
    err401.response = { status: 401, data: { success: false, message: 'Token expired' } }
    nextError = err401
    await assert.rejects(() => getActivities())
    assert.equal(unauths.length, 1)
    assert.equal(toasts.length, 1)
    assert.equal(toasts[0].status, 401)

    const err500Suppressed = new Error('Server error')
    err500Suppressed.response = { status: 500, data: { success: false, message: 'Boom' } }
    err500Suppressed.config = { suppressGlobalErrorToast: true }
    nextError = err500Suppressed
    await assert.rejects(() =>
      getNotifications(false, { suppressGlobalErrorToast: true }),
    )
    assert.equal(toasts.length, 1)
  } finally {
    unsubToast()
    unsubUnauth()
  }
})
