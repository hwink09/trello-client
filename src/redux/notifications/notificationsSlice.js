import { createSlice, createAsyncThunk } from '@reduxjs/toolkit'
import authorizeAxiosInstance from '~/utils/authorizeAxios'

// Khởi tạo giá trị của một Slice trong Redux
const initialState = {
  currentNotifications: [],
  currentUserId: null,
  requestId: null,
  status: 'idle',
  hasUnread: false,
  changedDuringRequest: {},
  pendingInvitations: {},
}

// Các hành động gọi API (bất đồng bộ) và cập nhật dữ liệu vào redux, dùng createAsyncThunk đi kèm với extraReducers
export const fetchInvitationsAPI = createAsyncThunk(
  'notifications/fetchInvitationsAPI',
  async (_, { signal }) => {
    const res = await authorizeAxiosInstance.get('/v1/invitations', { signal, silent: true })
    return res.data
  },
  {
    condition: (userId, { getState }) => getState().notifications.currentUserId === userId,
  },
)

export const updateBoardInvitationAPI = createAsyncThunk(
  'notifications/updateBoardInvitationAPI',
  async ({ status, invitationId }, { rejectWithValue }) => {
    try {
      const res = await authorizeAxiosInstance.put(`/v1/invitations/board/${invitationId}`, {
        status,
      })
      return res.data
    } catch (error) {
      if (error.response?.status === 404 || error.response?.status === 409) {
        return rejectWithValue('refresh')
      }
      throw error
    }
  },
  {
    condition: ({ invitationId, userId }, { getState }) => {
      const { currentUserId, pendingInvitations } = getState().notifications
      return currentUserId === userId && !pendingInvitations[invitationId]
    },
  },
)

const notificationsSlice = createSlice({
  name: 'notifications',
  initialState,
  reducers: {
    initializeNotifications: (state, { payload: userId }) => {
      if (state.currentUserId !== userId) return { ...initialState, currentUserId: userId }
    },
    markNotificationsRead: (state) => {
      state.hasUnread = false
    },
    addNotification: (state, { payload: invitation }) => {
      if (
        !state.currentUserId ||
        invitation?.inviteeId !== state.currentUserId ||
        !invitation._id
      ) {
        return
      }
      if (!state.currentNotifications.some(({ _id }) => _id === invitation._id)) {
        state.currentNotifications.unshift(invitation)
        state.hasUnread = true
      }
      if (state.requestId) state.changedDuringRequest[invitation._id] = true
    },
  },
  // Extra reducers để xử lí các hành động bất đồng bộ (gọi API)
  extraReducers: (builder) => {
    builder.addCase(fetchInvitationsAPI.pending, (state, { meta }) => {
      state.status = 'loading'
      state.requestId = meta.requestId
    })
    builder.addCase(fetchInvitationsAPI.fulfilled, (state, { meta, payload }) => {
      if (state.requestId !== meta.requestId) return
      state.requestId = null
      state.status = 'ready'
      const cached = new Map(state.currentNotifications.map((row) => [row._id, row]))
      const fetched = new Map(
        payload
          .filter(({ inviteeId }) => inviteeId === state.currentUserId)
          .map((invitation) => [invitation._id, invitation]),
      )
      for (const invitation of fetched.values()) {
        if (!cached.has(invitation._id) && invitation.boardInvitation?.status === 'PENDING') {
          state.hasUnread = true
        }
      }
      // Socket events and replies can arrive while the list request is pending.
      for (const invitation of cached.values()) {
        const match = fetched.get(invitation._id)
        if (
          (!match && state.changedDuringRequest[invitation._id]) ||
          (match && new Date(invitation.updatedAt) > new Date(match.updatedAt))
        ) {
          fetched.set(invitation._id, invitation)
        }
      }
      state.changedDuringRequest = {}
      state.currentNotifications = [...fetched.values()].sort(
        (first, second) => new Date(second.createdAt) - new Date(first.createdAt),
      )
      if (!state.currentNotifications.some((row) => row.boardInvitation?.status === 'PENDING')) {
        state.hasUnread = false
      }
    })
    builder.addCase(fetchInvitationsAPI.rejected, (state, { meta }) => {
      if (state.requestId !== meta.requestId) return
      state.requestId = null
      state.status = meta.aborted ? 'idle' : 'error'
      state.changedDuringRequest = {}
    })
    builder.addCase(updateBoardInvitationAPI.pending, (state, { meta }) => {
      state.pendingInvitations[meta.arg.invitationId] = meta.requestId
    })
    builder.addCase(updateBoardInvitationAPI.fulfilled, (state, { meta, payload }) => {
      if (state.pendingInvitations[meta.arg.invitationId] !== meta.requestId) return
      const invitation = state.currentNotifications.find(({ _id }) => _id === payload._id)
      if (invitation) {
        invitation.boardInvitation = payload.boardInvitation
        invitation.updatedAt = payload.updatedAt
        if (state.requestId) state.changedDuringRequest[invitation._id] = true
      }
    })
    builder.addMatcher(updateBoardInvitationAPI.settled, (state, { meta }) => {
      if (state.pendingInvitations[meta.arg.invitationId] === meta.requestId) {
        delete state.pendingInvitations[meta.arg.invitationId]
      }
    })
  },
})

export const { addNotification, initializeNotifications, markNotificationsRead } =
  notificationsSlice.actions

// Selector để lấy dữ liệu từ Redux store
export const selectNotificationsForUser = (state, userId) =>
  state.notifications.currentUserId === userId ? state.notifications : initialState

export const notificationsReducer = notificationsSlice.reducer
