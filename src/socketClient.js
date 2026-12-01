import { io } from 'socket.io-client'
import { API_ROOT } from '~/utils/constants'

// Share the connection across routes. Components manage their own listeners.
// https://socket.io/how-to/use-with-react
// Socket.IO client configuration cho production deployment
export const socketIoInstance = io(API_ROOT, {
  // Prefer WebSocket to avoid polling issues on Render.
  // Sử dụng websocket transport để tránh polling issues trên Render
  transports: ['websocket', 'polling'],
  // Enable credentials để gửi cookies
  withCredentials: true,
  // Allow time for the hosted API to wake up from idle.
  // Tăng timeout cho Render free tier (server có thể sleep)
  timeout: 20000,
  // Auto-reconnect settings
  reconnection: true,
  reconnectionDelay: 1000,
  reconnectionDelayMax: 5000,
  reconnectionAttempts: 5,
})

// Ghi chú từ trước Phase 04 về phiên bản cũ.
// Cấu hình socket.io client và export ra biến socketIoInstance
