import { Navigate } from 'react-router-dom'
import AuthLayout from '~/components/Auth/AuthLayout'
import LoginForm from './LoginForm'
import RegisterForm from './RegisterForm'
import { useSelector } from 'react-redux'
import { selectCurrentUser } from '~/redux/user/userSlice'

function Auth({ register = false }) {
  const currentUser = useSelector(selectCurrentUser)
  if (currentUser) {
    return <Navigate to="/" replace={true} />
  }

  return <AuthLayout>{register ? <RegisterForm /> : <LoginForm />}</AuthLayout>
}

export default Auth
