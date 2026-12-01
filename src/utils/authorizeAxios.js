import axios from 'axios'
import { toast } from 'react-toastify'
import { interceptorLoadingElements } from '~/utils/formatters'
import { API_ROOT } from '~/utils/constants'

let onUnauthorized
let refreshTokenPromise = null

export const setUnauthorizedHandler = (handler) => {
  onUnauthorized = handler
}

const authorizeAxiosInstance = axios.create({
  timeout: 1000 * 60 * 10,
  // The browser sends the HTTP-only access and refresh cookies to the API.
  withCredentials: true,
})

// https://axios-http.com/docs/interceptors
authorizeAxiosInstance.interceptors.request.use((config) => {
  interceptorLoadingElements(true)
  return config
})

authorizeAxiosInstance.interceptors.response.use(
  (response) => {
    interceptorLoadingElements(false)
    return response
  },
  (error) => {
    interceptorLoadingElements(false)
    if (axios.isCancel(error)) return Promise.reject(error)

    const status = error.response?.status
    if (status === 401) onUnauthorized?.()

    const originalRequest = error.config
    // The API uses 410 to signal an expired access token that may be refreshed.
    if (status === 410 && originalRequest && !originalRequest._retry) {
      originalRequest._retry = true

      // Concurrent expired requests wait for the same cookie refresh.
      if (!refreshTokenPromise) {
        refreshTokenPromise = authorizeAxiosInstance
          .get(`${API_ROOT}/v1/users/refresh_token`)
          .catch((refreshError) => {
            onUnauthorized?.()
            throw refreshError
          })
          .finally(() => {
            refreshTokenPromise = null
          })
      }

      // Retry only after the backend has refreshed the access cookie.
      return refreshTokenPromise.then(() => authorizeAxiosInstance(originalRequest))
    }

    if (status !== 410) {
      toast.error(error.response?.data?.message || error.message)
    }
    return Promise.reject(error)
  },
)

export default authorizeAxiosInstance
