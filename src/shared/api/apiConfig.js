import axios from 'axios'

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
  (error) => {
    const serverMessage = error?.response?.data?.message
    if (typeof serverMessage === 'string' && serverMessage.trim()) {
      error.apiMessage = serverMessage.trim()
    }
    return Promise.reject(error)
  },
)

export const getActivities = (params) =>
  params ? api.get('/activities', { params }) : api.get('/activities')

export const addActivity = (activity) => api.post('/activities', activity)

export const getActivityDetail = (id) => api.get(`/activities/${id}`)

export const getActivityRecommendation = (id) =>
  api.get(`/recommendations/activity/${id}`)

export const getNotifications = (unreadOnly = false) =>
  api.get('/notifications', { params: { unreadOnly } })

export const markNotificationRead = (id) =>
  api.patch(`/notifications/${id}/read`)

export const markAllNotificationsRead = () =>
  api.patch('/notifications/read-all')

export default api
