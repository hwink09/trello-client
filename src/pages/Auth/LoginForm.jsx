import { useRef, useState } from 'react'
import { Link, useSearchParams, useNavigate } from 'react-router-dom'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Avatar from '@mui/material/Avatar'
import LockIcon from '@mui/icons-material/Lock'
import Typography from '@mui/material/Typography'
import { Card as MuiCard } from '@mui/material'
import TrelloIcon from '~/assets/trello.svg?react'
import CardActions from '@mui/material/CardActions'
import TextField from '@mui/material/TextField'
import Zoom from '@mui/material/Zoom'
import Alert from '@mui/material/Alert'
import { useForm } from 'react-hook-form'
import ResendVerification from '~/components/Auth/ResendVerification'
import FieldErrorAlert from '~/components/Form/FieldErrorAlert'

import {
  EMAIL_RULE,
  PASSWORD_RULE,
  FIELD_REQUIRED_MESSAGE,
  PASSWORD_RULE_MESSAGE,
  EMAIL_RULE_MESSAGE,
} from '~/utils/validators'

import { useDispatch } from 'react-redux'
import { loginUserAPI } from '~/redux/user/userSlice'
import { toast } from 'react-toastify'

function LoginForm() {
  const dispatch = useDispatch()
  const navigate = useNavigate()
  const [verificationEmail, setVerificationEmail] = useState(null)
  const loginEmailRef = useRef(null)

  const {
    register,
    handleSubmit,
    getValues,
    formState: { errors, isSubmitting },
  } = useForm()
  const emailField = register('email', {
    required: FIELD_REQUIRED_MESSAGE,
    pattern: { value: EMAIL_RULE, message: EMAIL_RULE_MESSAGE },
  })

  const [searchParams] = useSearchParams()
  const verifiedEmail = searchParams.get('verifiedEmail')

  const submitLogIn = (data) => {
    const { email, password } = data
    loginEmailRef.current = email
    return toast
      .promise(dispatch(loginUserAPI({ email, password })), {
        pending: 'Logging in...',
      })
      .then((result) => {
        if (loginUserAPI.fulfilled.match(result)) {
          navigate('/')
        } else if (loginEmailRef.current === email && getValues('email') === email) {
          setVerificationEmail(result.payload?.requiresVerification ? email : null)
        }
      })
  }

  return (
    <Box sx={{ width: '100%', maxWidth: 380 }}>
      <Zoom in={true} style={{ transitionDelay: '200ms' }}>
        <MuiCard sx={{ width: '100%', marginTop: { xs: '3em', sm: '6em' } }}>
          <Box
            sx={{
              margin: '1em',
              display: 'flex',
              justifyContent: 'center',
              gap: 1,
            }}
          >
            <Avatar sx={{ bgcolor: 'primary.main' }}>
              <LockIcon />
            </Avatar>
            <Avatar sx={{ bgcolor: 'primary.main' }}>
              <TrelloIcon />
            </Avatar>
          </Box>
          <Box
            sx={{
              marginTop: '1em',
              display: 'flex',
              justifyContent: 'center',
              color: (theme) => theme.palette.grey[500],
            }}
          >
            Author: Hwinkdev
          </Box>
          <Box
            sx={{
              marginTop: '1em',
              display: 'flex',
              justifyContent: 'center',
              flexDirection: 'column',
              padding: '0 1em',
            }}
          >
            {verifiedEmail && (
              <Alert severity="success" sx={{ '.MuiAlert-message': { overflowWrap: 'anywhere' } }}>
                Your email&nbsp;
                <Typography
                  component="span"
                  variant="inherit"
                  sx={{ fontWeight: 'bold', '&:hover': { color: '#fdba26' } }}
                >
                  {verifiedEmail}
                </Typography>
                &nbsp;has been verified.
                <br />
                Now you can login to enjoy our services! Have a good day!
              </Alert>
            )}
          </Box>
          <form onSubmit={(event) => handleSubmit(submitLogIn)(event)}>
            <Box sx={{ padding: '0 1em 1em 1em' }}>
              <Box sx={{ marginTop: '1em' }}>
                <TextField
                  autoComplete="username"
                  autoFocus
                  fullWidth
                  label="Enter Email..."
                  type="text"
                  variant="outlined"
                  error={!!errors['email']}
                  {...emailField}
                  onChange={(event) => {
                    loginEmailRef.current = null
                    setVerificationEmail(null)
                    emailField.onChange(event)
                  }}
                />
                <FieldErrorAlert errors={errors} fieldName={'email'} />
              </Box>

              <Box sx={{ marginTop: '1em' }}>
                <TextField
                  fullWidth
                  label="Enter Password..."
                  autoComplete="current-password"
                  type="password"
                  variant="outlined"
                  error={!!errors['password']}
                  {...register('password', {
                    required: FIELD_REQUIRED_MESSAGE,
                    pattern: {
                      value: PASSWORD_RULE,
                      message: PASSWORD_RULE_MESSAGE,
                    },
                  })}
                />
                <FieldErrorAlert errors={errors} fieldName={'password'} />
              </Box>
            </Box>
            <CardActions sx={{ padding: '0 1em 1em 1em' }}>
              <Button
                disabled={isSubmitting}
                type="submit"
                variant="contained"
                color="primary"
                size="large"
                fullWidth
              >
                Login
              </Button>
            </CardActions>
          </form>
          <Box sx={{ textAlign: 'center' }}>
            <ResendVerification email={verificationEmail} hidden={!verificationEmail} />
          </Box>
          <Box sx={{ padding: '0 1em 1em 1em', textAlign: 'center' }}>
            <Typography>Don&apos;t have an account? Sign up now.</Typography>
            <Link to="/register" style={{ textDecoration: 'none' }}>
              <Typography sx={{ color: 'primary.main', '&:hover': { color: '#ffbb39' } }}>
                Create account!
              </Typography>
            </Link>
          </Box>
        </MuiCard>
      </Zoom>
    </Box>
  )
}

export default LoginForm
