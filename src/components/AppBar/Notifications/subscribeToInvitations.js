import {
  addNotification,
  fetchInvitationsAPI,
  initializeNotifications,
} from '~/redux/notifications/notificationsSlice'
import { restoreSessionAPI } from '~/redux/user/userSlice'

export function subscribeToInvitations({ userId, dispatch, socket }) {
  dispatch(initializeNotifications(userId))
  let active = true
  let authRetryUsed = false
  let request

  const refresh = () => {
    request?.abort()
    request = dispatch(fetchInvitationsAPI(userId))
    return request
  }
  const recoverSocket = async () => {
    if (authRetryUsed) return
    authRetryUsed = true
    const result = await dispatch(restoreSessionAPI())
    if (active && result.payload?._id === userId) socket.connect()
  }
  const onConnect = () => {
    authRetryUsed = false
    // Read after joining the room to catch invitations saved while disconnected.
    refresh()
  }
  const onDisconnect = (reason) => {
    if (reason === 'io server disconnect') recoverSocket()
  }
  const onConnectError = (error) => {
    if (error.data?.code === 'SESSION_REQUIRED') recoverSocket()
  }
  const onReceiveInvitation = (invitation) => dispatch(addNotification(invitation))

  socket.on('connect', onConnect)
  socket.on('disconnect', onDisconnect)
  socket.on('connect_error', onConnectError)
  socket.on('BE_USER_INVITED_TO_BOARD', onReceiveInvitation)
  // Load even if Socket.IO is unavailable.
  refresh()
  socket.connect()

  return {
    refresh,
    stop() {
      active = false
      request?.abort()
      socket.off('connect', onConnect)
      socket.off('disconnect', onDisconnect)
      socket.off('connect_error', onConnectError)
      socket.off('BE_USER_INVITED_TO_BOARD', onReceiveInvitation)
      socket.disconnect()
    },
  }
}
