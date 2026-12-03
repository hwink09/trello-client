import { useState } from 'react'
import { Link } from 'react-router-dom'
import Alert from '@mui/material/Alert'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Avatar from '@mui/material/Avatar'
import LockIcon from '@mui/icons-material/Lock'
import Stack from '@mui/material/Stack'
import Typography from '@mui/material/Typography'
import { Card as MuiCard } from '@mui/material'
import TrelloIcon from '~/assets/trello.svg?react'
import CardActions from '@mui/material/CardActions'
import TextField from '@mui/material/TextField'
import Zoom from '@mui/material/Zoom'
import { useForm } from 'react-hook-form'
import ResendVerification from '~/components/Auth/ResendVerification'
import FieldErrorAlert from '~/components/Form/FieldErrorAlert'
import {
  EMAIL_RULE,
  FIELD_REQUIRED_MESSAGE,
  validateNewPassword,
  EMAIL_RULE_MESSAGE,
} from '~/utils/validators'
import { registerUserAPI } from '~/apis'
import { authRateLimitMessage } from '~/utils/retryAfter'
import { toast } from 'react-toastify'

function RegisterForm() {
  const [registration, setRegistration] = useState(null)
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
    getValues,
  } = useForm()
  const submitRegister = async ({ email, password }) => {
    try {
      await toast.promise(registerUserAPI({ email, password }), {
        pending: 'Registering...',
      })
      toast.success('Registration successful! Check your email to verify your account.')
      setRegistration({ email, deliveryFailed: false })
    } catch (error) {
      const { status, data } = error.response ?? {}
      if (
        status === 502 &&
        data?.code === 'VERIFICATION_EMAIL_SEND_FAILED' &&
        data.accountCreated === true
      ) {
        toast.warning('Your account was created, but we could not send the verification email.')
        setRegistration({ email, deliveryFailed: true })
      } else if (status === 409) {
        toast.error('Unable to register with this email. If you already have an account, log in.')
      } else if (status === 429) {
        toast.error(authRateLimitMessage(error.response.headers?.['retry-after']))
      } else {
        toast.error(data?.message || 'Unable to register. Please try again.')
      }
    }
  }

  if (registration) {
    return (
      <MuiCard sx={{ width: '100%', maxWidth: 380, mt: { xs: '3em', sm: '6em' }, p: 2 }}>
        <Stack spacing={2}>
          <Typography component="h1" variant="h6">
            Verify your email
          </Typography>
          <Typography sx={{ overflowWrap: 'anywhere' }}>{registration.email}</Typography>
          <Alert severity={registration.deliveryFailed ? 'warning' : 'info'}>
            {registration.deliveryFailed
              ? 'Your account is ready for verification. Request a new email to activate it.'
              : 'Check your inbox and spam folder for the verification link.'}
          </Alert>
          <Stack sx={{ alignItems: 'center' }}>
            <ResendVerification
              email={registration.email}
              initialCooldown={!registration.deliveryFailed}
            />
            <Button component={Link} to="/login">
              Go to login
            </Button>
          </Stack>
        </Stack>
      </MuiCard>
    )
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
            Author: HwinkDev
          </Box>
          <form onSubmit={handleSubmit(submitRegister)}>
            <Box sx={{ padding: '0 1em 1em 1em' }}>
              <Box sx={{ marginTop: '1em' }}>
                <TextField
                  autoFocus
                  fullWidth
                  label="Enter Email..."
                  type="text"
                  variant="outlined"
                  error={!!errors['email']}
                  {...register('email', {
                    required: FIELD_REQUIRED_MESSAGE,
                    pattern: {
                      value: EMAIL_RULE,
                      message: EMAIL_RULE_MESSAGE,
                    },
                  })}
                />
                <FieldErrorAlert errors={errors} fieldName={'email'} />
              </Box>

              <Box sx={{ marginTop: '1em' }}>
                <TextField
                  fullWidth
                  label="Enter Password..."
                  type="password"
                  variant="outlined"
                  error={!!errors['password']}
                  {...register('password', {
                    required: FIELD_REQUIRED_MESSAGE,
                    validate: validateNewPassword,
                  })}
                />
                <FieldErrorAlert errors={errors} fieldName={'password'} />
              </Box>

              <Box sx={{ marginTop: '1em' }}>
                <TextField
                  fullWidth
                  label="Enter Password Confirmation..."
                  type="password"
                  variant="outlined"
                  error={!!errors['password_confirmation']}
                  {...register('password_confirmation', {
                    validate: (value) => {
                      if (value === getValues('password')) {
                        return true
                      }
                      return 'Password confirmation does not match!'
                    },
                  })}
                />
                <FieldErrorAlert errors={errors} fieldName={'password_confirmation'} />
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
                Register
              </Button>
            </CardActions>
          </form>
          <Box sx={{ padding: '0 1em 1em 1em', textAlign: 'center' }}>
            <Typography>Already have an account?</Typography>
            <Link to="/login" style={{ textDecoration: 'none' }}>
              <Typography sx={{ color: 'primary.main', '&:hover': { color: '#ffbb39' } }}>
                Log in!
              </Typography>
            </Link>
          </Box>
        </MuiCard>
      </Zoom>
    </Box>
  )
}

export default RegisterForm
