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
  // Kỹ thuật chặn spam click
  interceptorLoadingElements(true)
  return config
})

// Interceptor Response: can thiệp vào giữa những cái response nhận về
authorizeAxiosInstance.interceptors.response.use(
  (response) => {
    // Kỹ thuật chặn spam click
    interceptorLoadingElements(false)
    return response
  },
  (error) => {
    // Any status codes that falls outside the range of 2xx cause this function to trigger
    // Do something with response error
    interceptorLoadingElements(false)
    if (axios.isCancel(error)) return Promise.reject(error)

    const status = error.response?.status
    if (status === 401) onUnauthorized?.()

    const originalRequest = error.config
    // The API uses 410 to signal an expired access token that may be refreshed.
    if (status === 410 && originalRequest && !originalRequest._retry) {
      originalRequest._retry = true

      // Concurrent expired requests wait for the same cookie refresh.
      // gọi api refresh token đồng thời gán vào refreshTokenPromise
      if (!refreshTokenPromise) {
        refreshTokenPromise = authorizeAxiosInstance
          .get(`${API_ROOT}/v1/users/refresh_token`)
          .catch((refreshError) => {
            onUnauthorized?.()
            throw refreshError
          })
          .finally(() => {
            // dù api có ok hay lỗi thì vẫn luôn gán lại cái refreshTokenPromise về null như ban đầu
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

// Ghi chú từ trước Phase 04 về phiên bản cũ.
/**
 * không thể import ( store ) form '~/redux/store' theo cách thông thường ở đây
 * Giải pháp: Inject store: đây là kỹ thuật khi cần sử dụng biến redux store ở các file ngoài phạm vi component như file authorize hiện tại
 * Hiểu đơn giản: Khi ứng dụng bắt đầu chạy, code sẽ chạy vào main.jsx đầu tiên, từ bên đó ta sẽ gọi hàm injectStore ngay lập tức để gán biến mainStore vào biến axiosReduxStore cục bộ trong file này
 */

// Khởi tạo một đối tượng Axios (authorizeAxiosInstance) mục đích để custom và cấu hình chung cho dự án

// Thời gian chờ tối đa của một request: để 10 phút

// withCredentials: sẽ cho phép axios tự dộng gửi cookie trong mỗi lần request lên BE (phục vụ việc lưu JWT tokens (refresh và access) vào trong httpOnly Cookie của trình duyệt)

/**
 * Cấu hình Interceptors (Bộ đánh chặn vào giữa mọi Request và Response)
 *  https://axios-http.com/docs/interceptors
 */
// Interceptor Request: can thiệp vào giữa những cái request API

// Do something with request error

// Khởi tạo một promise để gọi api refresh token
// Mục đích để khi nào gọi api refresh_token xong thì mới retry lại nhiều api bị lỗi trước đó

// TH1: Nếu nhận mã 410 từ BE, thì gọi đến API logout luôn

// TH2: Nếu nhận mã 401 từ BE => gọi API refresh token để làm mới lại accessToken
// Đầu tiền lấy được các request API đang bị lỗi thông qua error.config

// Nếu nhận bất kì lỗi nào từ api refresh token thì logout luôn

// cần return trường hợp refreshTokenPromise chạy thành công và xử lí thêm ở đây:

// The backend has already refreshed the httpOnly cookie.

// Xử lí tập trung phần hiển thị thông báo lỗi trả về từ mọi API (viết 1 lần: Clean Code)

//Dùng toastify để hiển thị bất kì mọi mã lỗi lên màn hình - Ngoại trừ mã 410 - Gone phục vụ việc tự động refresh lại token
