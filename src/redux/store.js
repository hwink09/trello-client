import { combineReducers, configureStore } from '@reduxjs/toolkit'
import {
  FLUSH,
  PAUSE,
  PERSIST,
  PURGE,
  REGISTER,
  REHYDRATE,
  createTransform,
  persistReducer,
} from 'redux-persist'
import storage from 'redux-persist/es/storage'
import { activeBoardReducer } from './activeBoard/activeBoardSlice'
import { activeCardReducer } from './activeCard/activeCardSlice'
import {
  clearSession,
  loginUserAPI,
  logoutUserAPI,
  restoreSessionAPI,
  userReducer,
} from './user/userSlice'
import { notificationsReducer } from './notifications/notificationsSlice'

// combine reducer
const reducers = combineReducers({
  activeBoard: activeBoardReducer,
  activeCard: activeCardReducer,
  user: userReducer,
  notifications: notificationsReducer,
})

const cachedProfile = (user) => {
  const profile = user?.currentUser
  return {
    currentUser: profile?._id
      ? { _id: profile._id, displayName: profile.displayName, avatar: profile.avatar }
      : null,
  }
}

const profileTransform = createTransform(cachedProfile, cachedProfile, { whitelist: ['user'] })

// Clear board/card/invitation state together with the old account.
const reducer = (state, action) => {
  if (
    state &&
    (clearSession.match(action) ||
      logoutUserAPI.fulfilled.match(action) ||
      loginUserAPI.fulfilled.match(action) ||
      (restoreSessionAPI.fulfilled.match(action) &&
        state.user.sessionRequestId === action.meta.requestId &&
        state.user.currentUser?._id !== action.payload._id))
  ) {
    return reducers({ user: state.user }, action)
  }
  return reducers(state, action)
}

const persistedReducer = persistReducer(
  {
    key: 'root',
    storage,
    whitelist: ['user'],
    transforms: [profileTransform],
    stateReconciler: (saved, _original, reduced) => ({
      ...reduced,
      user: { ...reduced.user, ...cachedProfile(saved?.user) },
    }),
  },
  reducer,
)

export const store = configureStore({
  reducer: persistedReducer,
  devTools: import.meta.env.DEV && {
    actionSanitizer: (action) =>
      action.type.startsWith('user/') && action.meta?.arg
        ? { ...action, meta: { ...action.meta, arg: '[redacted]' } }
        : action,
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      // Redux Persist uses callbacks in its lifecycle actions.
      serializableCheck: { ignoredActions: [FLUSH, REHYDRATE, PAUSE, PERSIST, PURGE, REGISTER] },
    }),
})
