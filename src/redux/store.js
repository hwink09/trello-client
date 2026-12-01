import { combineReducers, configureStore } from '@reduxjs/toolkit'
import { FLUSH, PAUSE, PERSIST, PURGE, REGISTER, REHYDRATE, persistReducer } from 'redux-persist'
import storage from 'redux-persist/es/storage'
import { activeBoardReducer } from './activeBoard/activeBoardSlice'
import { activeCardReducer } from './activeCard/activeCardSlice'
import { userReducer } from './user/userSlice'
import { notificationsReducer } from './notifications/notificationsSlice'

// combine reducer
const reducers = combineReducers({
  activeBoard: activeBoardReducer,
  activeCard: activeCardReducer,
  user: userReducer,
  notifications: notificationsReducer,
})

// Restore the signed-in user across reloads. Board, card, and invitation data are fetched again.
const persistedReducer = persistReducer({ key: 'root', storage, whitelist: ['user'] }, reducers)

export const store = configureStore({
  reducer: persistedReducer,
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      // Redux Persist uses callbacks in its lifecycle actions.
      serializableCheck: { ignoredActions: [FLUSH, REHYDRATE, PAUSE, PERSIST, PURGE, REGISTER] },
    }),
})

// Ghi chú từ trước Phase 04 về phiên bản cũ.
/**
 * Cấu hình redux-persist
 * https://www.npmjs.com/package/redux-persist
 * https://edvins.io/how-to-use-redux-persist-with-redux-toolkit
 */

// defaults to localStorage for web

// Cấu hình persist

// các slice dữ liệu DƯỢC PHÉP duy trì qua mỗi lần f5 web
// blacklist: ['user'] // các slice dữ liệu KHÔNG ĐƯỢC PHÉP duy trì qua mỗi lần f5 web

// Thực hiện persist reducer

// Fix warning error when implement redux-persist
// https://stackoverflow.com/a/63244831
