import { createSlice, createAsyncThunk } from '@reduxjs/toolkit'
import authorizeAxiosInstance from '~/utils/authorizeAxios'

// Khởi tạo giá trị của một Slice trong Redux
const initialState = {
  currentNotifications: [],
  currentUserId: null,
  requestId: null,
  pendingInvitations: {},
}

// Các hành động gọi API (bất đồng bộ) và cập nhật dữ liệu vào redux, dùng createAsyncThunk đi kèm với extraReducers
export const fetchInvitationsAPI = createAsyncThunk(
  'notifications/fetchInvitationsAPI',
  async (_, { signal }) => {
    const res = await authorizeAxiosInstance.get('/v1/invitations', { signal })
    return res.data
  },
)

export const updateBoardInvitationAPI = createAsyncThunk(
  'notifications/updateBoardInvitationAPI',
  async ({ status, invitationId }) => {
    const res = await authorizeAxiosInstance.put(`/v1/invitations/board/${invitationId}`, {
      status,
    })
    return res.data
  },
  {
    condition: ({ invitationId }, { getState }) =>
      !getState().notifications.pendingInvitations[invitationId],
  },
)

const notificationsSlice = createSlice({
  name: 'notifications',
  initialState,
  reducers: {
    addNotification: (state, { payload: invitation }) => {
      if (invitation.inviteeId !== state.currentUserId) return
      if (!state.currentNotifications.some(({ _id }) => _id === invitation._id)) {
        state.currentNotifications.unshift(invitation)
      }
    },
  },
  // Extra reducers để xử lí các hành động bất đồng bộ (gọi API)
  extraReducers: (builder) => {
    builder.addCase(fetchInvitationsAPI.pending, (state, { meta }) => {
      if (state.currentUserId !== meta.arg) state.currentNotifications = []
      state.currentUserId = meta.arg
      state.requestId = meta.requestId
    })
    builder.addCase(fetchInvitationsAPI.fulfilled, (state, { meta, payload }) => {
      if (state.requestId !== meta.requestId) return
      state.requestId = null
      const invitations = payload.toReversed()
      const fetched = new Map(invitations.map((invitation) => [invitation._id, invitation]))
      // Socket events and replies can arrive while the list request is pending.
      for (const invitation of state.currentNotifications) {
        const match = fetched.get(invitation._id)
        if (!match || new Date(invitation.updatedAt) > new Date(match.updatedAt)) {
          fetched.set(invitation._id, invitation)
        }
      }
      state.currentNotifications = [...fetched.values()].sort(
        (first, second) => new Date(second.createdAt) - new Date(first.createdAt),
      )
    })
    builder.addCase(fetchInvitationsAPI.rejected, (state, { meta }) => {
      if (state.requestId === meta.requestId) state.requestId = null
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
      }
    })
    builder.addMatcher(updateBoardInvitationAPI.settled, (state, { meta }) => {
      if (state.pendingInvitations[meta.arg.invitationId] === meta.requestId) {
        delete state.pendingInvitations[meta.arg.invitationId]
      }
    })
  },
})

export const { addNotification } = notificationsSlice.actions

// Selector để lấy dữ liệu từ Redux store
export const selectCurrentNotifications = (state) => state.notifications.currentNotifications

export const notificationsReducer = notificationsSlice.reducer
