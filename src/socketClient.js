import { io } from 'socket.io-client'
import { API_ROOT } from '~/utils/constants'

// Share the connection across routes. Components manage their own listeners.
// https://socket.io/how-to/use-with-react
export const socketIoInstance = io(API_ROOT, {
  // Prefer WebSocket to avoid polling issues on Render.
  transports: ['websocket', 'polling'],
  withCredentials: true,
  // Allow time for the hosted API to wake up from idle.
  timeout: 20000,
  reconnection: true,
  reconnectionDelay: 1000,
  reconnectionDelayMax: 5000,
  reconnectionAttempts: 5,
})
