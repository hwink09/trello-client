import { useEffect } from 'react'
import Alert from '@mui/material/Alert'
import Button from '@mui/material/Button'
import PageLoadingSpinner from '~/components/Loading/PageLoadingSpinner'
import { Routes, Route, Navigate, Outlet } from 'react-router-dom'

import Board from '~/pages/Boards/_id'
import Boards from '~/pages/Boards'
import NotFound from '~/pages/404/NotFound'
import Auth from '~/pages/Auth/Auth'
import AccountVerification from '~/pages/Auth/AccountVerification'
import Settings from '~/pages/Settings/Settings'

import { useDispatch, useSelector } from 'react-redux'
import { restoreSessionAPI, selectCurrentUser, selectSessionStatus } from '~/redux/user/userSlice'

/**
 * Giải pháp Clean Code trong việc xác định các route nào cần đăng nhập tài khoản xong thì mới cho truy cập
 * Sử dụng <Outlet /> của react-router-dom để hiển thị các Child Route
 * https://www.robinwieruch.de/react-router-private-routes/
 */
const ProtectedRoute = ({ user }) => {
  const dispatch = useDispatch()
  const status = useSelector(selectSessionStatus)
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
  if (!user) return <Navigate to="/login" replace />
  return <Outlet />
}

function App() {
  const dispatch = useDispatch()
  useEffect(() => {
    dispatch(restoreSessionAPI())
  }, [dispatch])
  const currentUser = useSelector(selectCurrentUser)
  return (
    <Routes>
      {/* Redirect Route */}
      <Route path="/" element={<Navigate to="/boards" replace={true} />} />

      {/* Protected Routes (Hiểu đơn giản là những route chỉ có thể truy cập khi đã login) */}
      <Route element={<ProtectedRoute user={currentUser} />}>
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
  )
}

export default App
