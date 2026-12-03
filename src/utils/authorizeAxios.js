import axios from 'axios'
import { toast } from 'react-toastify'
import { API_ROOT } from '~/utils/constants'

let onUnauthorized
let sessionVersion = 0
let accessVersion = 0
let refreshTokenPromise

export const setUnauthorizedHandler = (handler) => {
  onUnauthorized = handler
}

export const getSessionVersion = () => sessionVersion

// Login and logout wait for an earlier refresh so its Set-Cookie cannot overwrite theirs.
export const beginSessionChange = async () => {
  sessionVersion++
  await refreshTokenPromise?.catch(() => {})
}

const refreshPath = '/v1/users/refresh_token'
const isSessionBound = (config) => !config.skipSessionHandling || config.url === refreshPath

const authorizeAxiosInstance = axios.create({
  baseURL: API_ROOT,
  timeout: 60_000, // Allow for Render cold starts.
  withCredentials: true,
})

authorizeAxiosInstance.interceptors.request.use((config) => {
  config._sessionVersion ??= sessionVersion
  if (isSessionBound(config) && config._sessionVersion !== sessionVersion) {
    throw new axios.CanceledError()
  }
  config._accessVersion = accessVersion
  return config
})

authorizeAxiosInstance.interceptors.response.use(
  (response) => {
    if (isSessionBound(response.config) && response.config._sessionVersion !== sessionVersion) {
      throw new axios.CanceledError()
    }
    return response
  },
  async (error) => {
    const original = error.config
    const status = error.response?.status

    if (axios.isCancel(error)) throw error
    if (original && isSessionBound(original) && original._sessionVersion !== sessionVersion) {
      throw new axios.CanceledError()
    }

    if (original && !original.skipSessionHandling && status === 410 && !original._retry) {
      original._retry = true
      // 410 báo JWT hết hạn. Request trả về muộn có thể dùng cookie đã refresh.
      if (original._accessVersion === accessVersion) {
        refreshTokenPromise ??= authorizeAxiosInstance
          .get(refreshPath, { skipSessionHandling: true })
          .then(() => accessVersion++)
          .finally(() => {
            refreshTokenPromise = undefined
          })
        await refreshTokenPromise
      }

      if (original._sessionVersion !== sessionVersion) throw new axios.CanceledError()
      return await authorizeAxiosInstance(original)
    }

    const sessionFailed =
      (!original?.skipSessionHandling && (status === 401 || status === 410)) ||
      (original?.url === refreshPath && status === 403)
    if (sessionFailed) {
      sessionVersion++
      onUnauthorized?.()
    }

    if (!original?.silent && status !== 401) {
      const message = error.response?.data?.message || error.message
      toast.error(message, { toastId: message })
    }
    throw error
  },
)

export default authorizeAxiosInstance
