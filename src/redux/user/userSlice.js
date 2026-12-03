import { createSlice, createAsyncThunk } from '@reduxjs/toolkit'
import { toast } from 'react-toastify'
import authorizeAxiosInstance, { beginSessionChange } from '~/utils/authorizeAxios'
import { authRateLimitMessage } from '~/utils/retryAfter'

export const restoreSessionAPI = createAsyncThunk(
  'user/restoreSessionAPI',
  async (_, { signal }) => {
    const res = await authorizeAxiosInstance.get('/v1/users/me', { signal, silent: true })
    return res.data
  },
  {
    condition: (_, { getState }) =>
      !getState().user.sessionRequestId && !getState().user.authPending,
  },
)

export const loginUserAPI = createAsyncThunk(
  'user/loginUserAPI',
  async (data, { rejectWithValue }) => {
    await beginSessionChange()
    try {
      const res = await authorizeAxiosInstance.post('/v1/users/login', data, {
        skipSessionHandling: true,
        silent: true,
      })
      return res.data
    } catch (error) {
      const { status, data: response } = error.response ?? {}
      const requiresVerification =
        response?.code === 'ACCOUNT_VERIFICATION_REQUIRED' ||
        (!response?.code && response?.message === 'Account is not active!')
      if (status === 406 && requiresVerification) {
        toast.error('Verify your email before logging in.')
        return rejectWithValue({ requiresVerification: true })
      }
      toast.error(
        status === 429
          ? authRateLimitMessage(error.response.headers?.['retry-after'])
          : response?.message || 'Unable to log in. Please try again.',
      )
      throw error
    }
  },
  { condition: (_, { getState }) => !getState().user.authPending },
)

export const logoutUserAPI = createAsyncThunk(
  'user/logoutUserAPI',
  async (showSuccessMessage = true) => {
    await beginSessionChange()
    const res = await authorizeAxiosInstance.delete('/v1/users/logout', {
      skipSessionHandling: true,
    })
    if (showSuccessMessage) toast.success('Logout successfully!')
    return res.data
  },
  { condition: (_, { getState }) => !getState().user.authPending },
)

export const updateUserAPI = createAsyncThunk('user/updateUserAPI', async (data) => {
  const res = await authorizeAxiosInstance.put('/v1/users/update', data)
  return res.data
})

const signedOut = {
  currentUser: null,
  sessionStatus: 'anonymous',
  sessionRequestId: null,
  authPending: false,
}

const userSlice = createSlice({
  name: 'user',
  initialState: { ...signedOut, sessionStatus: 'checking' },
  reducers: {
    clearSession: () => signedOut,
  },
  // Dữ liệu đã lưu chỉ là hồ sơ dự phòng; API /me xác nhận phiên trước khi mở route.
  extraReducers: (builder) => {
    builder
      .addCase(restoreSessionAPI.pending, (state, { meta }) => {
        state.sessionRequestId = meta.requestId
        if (!state.currentUser || state.sessionStatus !== 'authenticated')
          state.sessionStatus = 'checking'
      })
      .addCase(restoreSessionAPI.fulfilled, (state, { meta, payload }) => {
        if (state.sessionRequestId !== meta.requestId) return
        state.sessionRequestId = null
        state.currentUser = payload
        state.sessionStatus = 'authenticated'
      })
      .addCase(restoreSessionAPI.rejected, (state, { meta }) => {
        if (state.sessionRequestId !== meta.requestId) return
        state.sessionRequestId = null
        if (state.sessionStatus !== 'authenticated') state.sessionStatus = 'unavailable'
      })
      .addCase(loginUserAPI.pending, (state) => {
        state.authPending = true
        state.sessionRequestId = null
        if (state.sessionStatus === 'checking') state.sessionStatus = 'anonymous'
      })
      .addCase(loginUserAPI.fulfilled, (state, { payload }) => {
        state.authPending = false
        state.currentUser = payload
        state.sessionStatus = 'authenticated'
      })
      .addCase(loginUserAPI.rejected, (state) => {
        state.authPending = false
      })
      .addCase(logoutUserAPI.pending, (state) => {
        state.authPending = true
        state.sessionRequestId = null
      })
      .addCase(logoutUserAPI.fulfilled, () => signedOut)
      .addCase(logoutUserAPI.rejected, (state) => {
        state.authPending = false
      })
      .addCase(updateUserAPI.fulfilled, (state, { payload }) => {
        if (state.currentUser?._id === payload._id) state.currentUser = payload
      })
  },
})

export const { clearSession } = userSlice.actions
export const selectSessionStatus = (state) => state.user.sessionStatus
export const selectCurrentUser = (state) =>
  state.user.sessionStatus === 'authenticated' ? state.user.currentUser : null
export const userReducer = userSlice.reducer
