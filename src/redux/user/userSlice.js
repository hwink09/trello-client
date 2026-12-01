import authorizeAxiosInstance from '~/utils/authorizeAxios'
import { createSlice, createAsyncThunk } from '@reduxjs/toolkit'
import { API_ROOT } from '~/utils/constants'
import { toast } from 'react-toastify'

export const loginUserAPI = createAsyncThunk('user/loginUserAPI', async (data) => {
  const res = await authorizeAxiosInstance.post(`${API_ROOT}/v1/users/login`, data)

  return res.data
})

export const logoutUserAPI = createAsyncThunk(
  'user/logoutUserAPI',
  async (showSuccessMessage = true) => {
    const res = await authorizeAxiosInstance.delete(`${API_ROOT}/v1/users/logout`)
    if (showSuccessMessage) {
      toast.success('Logout successfully!')
    }
    return res.data
  },
)

export const updateUserAPI = createAsyncThunk('user/updateUserAPI', async (data) => {
  const res = await authorizeAxiosInstance.put(`${API_ROOT}/v1/users/update`, data)
  return res.data
})

const userSlice = createSlice({
  name: 'user',
  initialState: { currentUser: null },

  extraReducers: (builder) => {
    builder.addCase(loginUserAPI.fulfilled, (state, action) => {
      state.currentUser = action.payload
    })
    builder.addCase(logoutUserAPI.fulfilled, (state) => {
      state.currentUser = null
    })
    builder.addCase(updateUserAPI.fulfilled, (state, action) => {
      state.currentUser = action.payload
    })
  },
})

export const selectCurrentUser = (state) => {
  return state.user.currentUser
}

export const userReducer = userSlice.reducer
