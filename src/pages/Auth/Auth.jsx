import { Navigate } from 'react-router-dom'
import Box from '@mui/material/Box'
import LoginForm from './LoginForm'
import RegisterForm from './RegisterForm'
import { useSelector } from 'react-redux'
import { selectCurrentUser } from '~/redux/user/userSlice'

function Auth({ register = false }) {
  const currentUser = useSelector(selectCurrentUser)
  if (currentUser) {
    return <Navigate to="/" replace={true} />
  }

  return (
    <Box
      sx={{
        display: 'flex',
        flexDirection: 'column',
        minHeight: '100vh',
        alignItems: 'center',
        justifyContent: 'flex-start',
        background:
          'url("https://res.cloudinary.com/dwwmhkhgy/image/upload/v1762677562/card_covers/ts6wcf6zivgotfzw6i3s.jpg")',
        backgroundRepeat: 'no-repeat',
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        boxShadow: 'inset 0 0 0 2000px rgba(0, 0, 0, 0.2)',
      }}
    >
      {register ? <RegisterForm /> : <LoginForm />}
    </Box>
  )
}

export default Auth

// Ghi chú từ trước Phase 04 về phiên bản cũ.
// console.log(location)
