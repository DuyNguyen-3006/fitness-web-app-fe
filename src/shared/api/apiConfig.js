import axios from 'axios'
import {
  classifyApiError,
  emitApiError,
  emitUnauthorized,
} from './apiEvents.js'

const API_URL = import.meta.env?.VITE_API_BASE_URL || 'http://localhost:8080/api'

const api = axios.create({
  baseURL: API_URL,
})

export function isApiResponseEnvelope(payload) {
  return (
    payload !== null &&
    typeof payload === 'object' &&
    !Array.isArray(payload) &&
    typeof payload.success === 'boolean' &&
    ('data' in payload || 'message' in payload || 'timestamp' in payload)
  )
}

export function unwrapApiResponse(payload) {
  if (!isApiResponseEnvelope(payload)) {
    return payload
  }
  if (!payload.success) {
    const error = new Error(payload.message || 'Request failed')
    error.apiMessage = payload.message || 'Request failed'
    error.apiResponse = payload
    throw error
  }
  return payload.data ?? null
}

export function extractActivitiesPage(data) {
  if (Array.isArray(data)) {
    return {
      items: data,
      page: 0,
      size: data.length,
      totalElements: data.length,
      totalPages: data.length > 0 ? 1 : 0,
      hasNext: false,
      hasPrevious: false,
    }
  }
  if (data && typeof data === 'object' && Array.isArray(data.content)) {
    return {
      items: data.content,
      page: Number(data.page) || 0,
      size: Number(data.size) || data.content.length,
      totalElements: Number(data.totalElements ?? data.content.length) || 0,
      totalPages: Number(data.totalPages) || 0,
      hasNext: Boolean(data.hasNext),
      hasPrevious: Boolean(data.hasPrevious),
    }
  }
  return {
    items: [],
    page: 0,
    size: 0,
    totalElements: 0,
    totalPages: 0,
    hasNext: false,
    hasPrevious: false,
  }
}

api.interceptors.request.use((config) => {
  const userId = localStorage.getItem('userId')
  const token = localStorage.getItem('token')

  if (token) {
    config.headers['Authorization'] = `Bearer ${token}`
  }

  if (userId) {
    config.headers['X-User-ID'] = userId
  }

  return config
})

api.interceptors.response.use(
  (response) => {
    const responseType = response.config?.responseType
    if (responseType === 'blob' || responseType === 'text' || responseType === 'arraybuffer') {
      return response
    }
    response.envelope = isApiResponseEnvelope(response.data) ? response.data : null
    response.data = unwrapApiResponse(response.data)
    return response
  },
  async (error) => {
    const responseData = error?.response?.data
    let serverMessage = responseData?.message
    if (!serverMessage && responseData instanceof Blob) {
      try {
        const text = await responseData.text()
        const parsed = JSON.parse(text)
        if (typeof parsed?.message === 'string') {
          serverMessage = parsed.message
        }
      } catch {
        // Non-JSON blob error body; leave apiMessage unset so caller falls back cleanly
      }
    }
    if (typeof serverMessage === 'string' && serverMessage.trim()) {
      error.apiMessage = serverMessage.trim()
    }
    const classified = classifyApiError(error)
    if (classified.isUnauthorized) {
      emitUnauthorized(classified)
    }
    if (classified.shouldToast) {
      emitApiError(classified)
    }
    return Promise.reject(error)
  },
)

export const getActivities = (params) =>
  params ? api.get('/activities', { params }) : api.get('/activities')

export const addActivity = (activity) => api.post('/activities', activity)

export const updateActivity = (id, activity) =>
  api.put(`/activities/${encodeURIComponent(id)}`, activity)

export const deleteActivity = (id) =>
  api.delete(`/activities/${encodeURIComponent(id)}`)

export const exportActivitiesCsv = (params = {}) =>
  api.get('/activities/export', {
    params: { format: 'csv', ...params },
    responseType: 'blob',
  })

export const getActivityDetail = (id) =>
  api.get(`/activities/${encodeURIComponent(id)}`)

export const getActivityRecommendation = (id) =>
  api.get(`/recommendations/activity/${encodeURIComponent(id)}`)

export const getNotifications = (unreadOnly = false, config = {}) =>
  api.get('/notifications', { ...config, params: { unreadOnly } })

export const markNotificationRead = (id) =>
  api.patch(`/notifications/${encodeURIComponent(id)}/read`)

export const markAllNotificationsRead = () =>
  api.patch('/notifications/read-all')

export const getActivityStatsSummary = ({ period = '30d', timezone } = {}) => {
  const params = { period }
  if (timezone) params.timezone = timezone
  return api.get('/activities/stats/summary', { params })
}

export const getActivityStatsTimeseries = ({
  granularity = 'daily',
  from,
  to,
  timezone,
} = {}) => {
  const params = { granularity }
  if (from) params.from = from
  if (to) params.to = to
  if (timezone) params.timezone = timezone
  return api.get('/activities/stats/timeseries', { params })
}

export const getActivityStatsStreak = ({ timezone } = {}) => {
  const params = {}
  if (timezone) params.timezone = timezone
  return api.get('/activities/stats/streak', { params })
}

export const getActivityPersonalRecords = ({ timezone } = {}) => {
  const params = {}
  if (timezone) params.timezone = timezone
  return api.get('/activities/stats/personal-records', { params })
}

export const getMyFitnessProfile = () => api.get('/users/me/fitness-profile')

export const upsertMyFitnessProfile = (profile) =>
  api.put('/users/me/fitness-profile', profile)

export const getBodyMetrics = ({ from, to } = {}) => {
  const params = {}
  if (from) params.from = from
  if (to) params.to = to
  return api.get('/users/me/body-metrics', { params })
}

export const logBodyMetric = (payload) =>
  api.post('/users/me/body-metrics', payload)

export const deleteBodyMetric = (logId) =>
  api.delete(`/users/me/body-metrics/${encodeURIComponent(logId)}`)

export const getGoals = (activeOnly = false) =>
  api.get('/goals', { params: { activeOnly } })

export const getGoalsCurrentProgress = ({ timezone } = {}) => {
  const params = {}
  if (timezone) params.timezone = timezone
  return api.get('/goals/current-progress', { params })
}

export const createGoal = (payload) => api.post('/goals', payload)

export const updateGoal = (goalId, payload) =>
  api.put(`/goals/${encodeURIComponent(goalId)}`, payload)

export const deleteGoal = (goalId) =>
  api.delete(`/goals/${encodeURIComponent(goalId)}`)

export const getAchievements = ({ timezone } = {}) => {
  const params = {}
  if (timezone) params.timezone = timezone
  return api.get('/achievements', { params })
}

export const getTemplates = ({ scope = 'all', type } = {}) => {
  const params = { scope }
  if (type) params.type = type
  return api.get('/templates', { params })
}

export const createTemplate = (payload) => api.post('/templates', payload)

export const updateTemplate = (templateId, payload) =>
  api.put(`/templates/${encodeURIComponent(templateId)}`, payload)

export const deleteTemplate = (templateId) =>
  api.delete(`/templates/${encodeURIComponent(templateId)}`)

export const startTemplateLog = (templateId, overridePayload) =>
  overridePayload
    ? api.post(
        `/templates/${encodeURIComponent(templateId)}/start-log`,
        overridePayload,
      )
    : api.post(`/templates/${encodeURIComponent(templateId)}/start-log`)

export default api
