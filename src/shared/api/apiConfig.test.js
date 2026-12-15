import assert from 'node:assert/strict'
import { beforeEach, test } from 'node:test'
import axios from 'axios'

const values = new Map()
const requests = []
Object.defineProperty(globalThis, 'localStorage', {
  configurable: true,
  value: { getItem: (key) => values.get(key) ?? null },
})

const originalAdapter = axios.defaults.adapter
axios.defaults.adapter = async (config) => {
  requests.push(config)
  return { status: 200, statusText: 'OK', headers: {}, data: {}, config }
}
const { addActivity, getActivities, getActivityDetail, getActivityRecommendation } = await import('./apiConfig.js')
axios.defaults.adapter = originalAdapter

beforeEach(() => {
  values.clear()
  requests.length = 0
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

  assert.deepEqual(requests.map((request) => request.url), [
    '/activities/activity-1',
    '/recommendations/activity/activity-1',
  ])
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
