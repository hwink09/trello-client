import { createSlice, createAsyncThunk } from '@reduxjs/toolkit'
import authorizeAxiosInstance from '~/utils/authorizeAxios'
import { API_ROOT } from '~/utils/constants'

const initialState = {
  currentNotifications: [],
  currentUserId: null,
}

export const fetchInvitationsAPI = createAsyncThunk(
  'notifications/fetchInvitationsAPI',
  async (_, { signal }) => {
    const res = await authorizeAxiosInstance.get(`${API_ROOT}/v1/invitations`, { signal })
    return res.data
  },
)

export const updateBoardInvitationAPI = createAsyncThunk(
  'notifications/updateBoardInvitationAPI',
  async ({ status, invitationId }) => {
    const res = await authorizeAxiosInstance.put(
      `${API_ROOT}/v1/invitations/board/${invitationId}`,
      { status },
    )
    return res.data
  },
)

const notificationsSlice = createSlice({
  name: 'notifications',
  initialState,
  reducers: {
    addNotification: (state, { payload: invitation }) => {
      if (!state.currentNotifications.some(({ _id }) => _id === invitation._id)) {
        state.currentNotifications.unshift(invitation)
      }
    },
  },
  extraReducers: (builder) => {
    builder.addCase(fetchInvitationsAPI.pending, (state, { meta }) => {
      if (state.currentUserId !== meta.arg) state.currentNotifications = []
      state.currentUserId = meta.arg
    })
    builder.addCase(fetchInvitationsAPI.fulfilled, (state, { meta, payload }) => {
      if (meta.arg !== state.currentUserId) return
      const invitations = Array.isArray(payload) ? payload.toReversed() : []
      const fetchedIds = new Set(invitations.map(({ _id }) => _id))
      // An invitation can arrive over Socket.IO while the list request is pending.
      state.currentNotifications = [
        ...state.currentNotifications.filter(
          ({ _id, inviteeId }) => inviteeId === state.currentUserId && !fetchedIds.has(_id),
        ),
        ...invitations,
      ]
    })
    builder.addCase(updateBoardInvitationAPI.fulfilled, (state, { payload }) => {
      const invitation = state.currentNotifications.find(({ _id }) => _id === payload?._id)
      if (invitation) invitation.boardInvitation = payload.boardInvitation
    })
  },
})

export const { addNotification } = notificationsSlice.actions

export const selectCurrentNotifications = (state) => state.notifications.currentNotifications

export const notificationsReducer = notificationsSlice.reducer
