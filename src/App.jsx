import { Suspense, useEffect } from 'react'
import Alert from '@mui/material/Alert'
import Button from '@mui/material/Button'
import PageLoadingSpinner from '~/components/Loading/PageLoadingSpinner'
import { lazyWithReload } from '~/customLibs/lazyWithReload'
import { Routes, Route, Navigate, Outlet } from 'react-router-dom'

import { useDispatch, useSelector } from 'react-redux'
import { restoreSessionAPI, selectCurrentUser, selectSessionStatus } from '~/redux/user/userSlice'

const Board = lazyWithReload(() => import('~/pages/Boards/_id'))
const Boards = lazyWithReload(() => import('~/pages/Boards'))
const NotFound = lazyWithReload(() => import('~/pages/404/NotFound'))
const Auth = lazyWithReload(() => import('~/pages/Auth/Auth'))
const AccountVerification = lazyWithReload(() => import('~/pages/Auth/AccountVerification'))
const Settings = lazyWithReload(() => import('~/pages/Settings/Settings'))

/**
 * Giải pháp Clean Code trong việc xác định các route nào cần đăng nhập tài khoản xong thì mới cho truy cập
 * Sử dụng <Outlet /> của react-router-dom để hiển thị các Child Route
 * https://www.robinwieruch.de/react-router-private-routes/
 */
const ProtectedRoute = () => {
  const dispatch = useDispatch()
  const status = useSelector(selectSessionStatus)
  const hasUser = useSelector((state) => Boolean(selectCurrentUser(state)))
  if (status === 'checking') return <PageLoadingSpinner caption="Checking your session..." />
  if (status === 'unavailable') {
    return (
      <Alert
        severity="error"
        action={<Button onClick={() => dispatch(restoreSessionAPI())}>Retry</Button>}
      >
        Unable to check your session. Verify your connection and try again.
      </Alert>
    )
  }
  if (!hasUser) return <Navigate to="/login" replace />
  return <Outlet />
}

function App() {
  const dispatch = useDispatch()
  useEffect(() => {
    dispatch(restoreSessionAPI())
  }, [dispatch])
  return (
    <Suspense fallback={<PageLoadingSpinner caption="Loading page..." />}>
      <Routes>
        {/* Redirect Route */}
        <Route path="/" element={<Navigate to="/boards" replace={true} />} />

        {/* Protected Routes (Hiểu đơn giản là những route chỉ có thể truy cập khi đã login) */}
        <Route element={<ProtectedRoute />}>
          {/* Board Details */}
          <Route path="/boards" element={<Boards />} />
          <Route path="/boards/:boardId" element={<Board />} />

          {/* User Setting */}
          <Route path="/settings/account" element={<Settings />} />
          <Route path="/settings/security" element={<Settings />} />
        </Route>

        {/* Authentication */}
        <Route path="/login" element={<Auth />} />
        <Route path="/register" element={<Auth register />} />
        <Route path="/account/verification" element={<AccountVerification />} />

        {/* 404 not found page */}
        <Route path="*" element={<NotFound />} />
      </Routes>
    </Suspense>
  )
}

export default App
