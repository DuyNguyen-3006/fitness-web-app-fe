import { useEffect, useState } from 'react'
import { extractActivitiesPage, getActivities } from '@/shared/api/apiConfig.js'

const EMPTY_PAGINATION = {
  page: 0,
  size: 20,
  totalElements: 0,
  totalPages: 0,
  hasNext: false,
  hasPrevious: false,
}

export function useActivities(refreshKey = 0, params = null) {
  const paramsKey = params ? JSON.stringify(params) : ''
  const requestKey = `${refreshKey}:${paramsKey}`

  const [state, setState] = useState({
    loadedKey: null,
    activities: [],
    pagination: EMPTY_PAGINATION,
    error: false,
  })

  useEffect(() => {
    let active = true
    const parsedParams = paramsKey ? JSON.parse(paramsKey) : undefined

    getActivities(parsedParams)
      .then((response) => {
        if (!active) return
        const pageData = extractActivitiesPage(response.data)
        setState({
          loadedKey: requestKey,
          activities: pageData.items,
          pagination: {
            page: pageData.page,
            size: pageData.size,
            totalElements: pageData.totalElements,
            totalPages: pageData.totalPages,
            hasNext: pageData.hasNext,
            hasPrevious: pageData.hasPrevious,
          },
          error: false,
        })
      })
      .catch((err) => {
        console.error(err)
        if (!active) return
        setState({
          loadedKey: requestKey,
          activities: [],
          pagination: EMPTY_PAGINATION,
          error: true,
        })
      })

    return () => {
      active = false
    }
  }, [requestKey, paramsKey])

  return {
    activities: state.activities,
    pagination: state.pagination,
    loading: state.loadedKey !== requestKey,
    error: state.error,
  }
}
