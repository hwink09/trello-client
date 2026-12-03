import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import Alert from '@mui/material/Alert'
import Button from '@mui/material/Button'
import Card from '@mui/material/Card'
import Stack from '@mui/material/Stack'
import Typography from '@mui/material/Typography'
import { Link, Navigate, useLocation, useSearchParams } from 'react-router-dom'
import { toast } from 'react-toastify'
import AuthLayout from '~/components/Auth/AuthLayout'
import ResendVerification from '~/components/Auth/ResendVerification'
import PageLoadingSpinner from '~/components/Loading/PageLoadingSpinner'
import { verifyUserAPI } from '~/apis'
import { readVerificationLink } from '~/utils/verificationLink'

function VerificationRecovery({ email, message, onRetry }) {
  return (
    <AuthLayout>
      <Card sx={{ width: '100%', maxWidth: 380, mt: { xs: '3em', sm: '6em' }, p: 2 }}>
        <Stack spacing={2}>
          <Typography component="h1" variant="h6">
            Account verification
          </Typography>
          <Alert severity="error">{message}</Alert>
          <Stack sx={{ alignItems: 'center' }}>
            {onRetry && <Button onClick={onRetry}>Try verification again</Button>}
            <ResendVerification email={email} />
            <Button component={Link} to="/login" replace>
              Back to login
            </Button>
          </Stack>
        </Stack>
      </Card>
    </AuthLayout>
  )
}

function VerifyAccount({ email, token }) {
  const [status, setStatus] = useState('pending')
  const [attempt, setAttempt] = useState(0)
  const requestRef = useRef(null)

  useEffect(() => {
    let active = true
    requestRef.current ??= verifyUserAPI({ email, token })
    requestRef.current.then(
      () => {
        if (active) {
          toast.success('Account verified! You can now log in.')
          setStatus('verified')
        }
      },
      (error) => {
        if (active) {
          const { status: statusCode } = error.response ?? {}
          setStatus([404, 406, 422].includes(statusCode) ? 'unusable' : 'failed')
        }
      },
    )
    return () => {
      // A response for a previous verification link must not redirect the current page.
      active = false
    }
  }, [attempt, email, token])

  const retry = () => {
    requestRef.current = null
    setStatus('pending')
    setAttempt((previous) => previous + 1)
  }

  if (status === 'pending') {
    return <PageLoadingSpinner caption="Verifying your account..." />
  }
  if (status === 'verified') {
    return <Navigate to="/login" replace />
  }

  const message =
    status === 'failed'
      ? 'Unable to verify your account right now. Try again or request a new link.'
      : 'This verification link can no longer be used. If you already verified your account, log in.'
  return (
    <VerificationRecovery
      email={email}
      message={message}
      onRetry={status === 'failed' ? retry : undefined}
    />
  )
}

function AccountVerification() {
  const { key, search } = useLocation()
  const [, setSearchParams] = useSearchParams()
  const [captured, setCaptured] = useState(null)
  if (captured?.key !== key) {
    const link = readVerificationLink(search)
    if (link) setCaptured({ ...link, key })
  }

  useLayoutEffect(() => {
    // Keep credentials in memory for retries and replace the token-bearing history entry.
    if (captured?.key === key) {
      setSearchParams(captured.remainingParams, { replace: true })
    }
  }, [captured, key, setSearchParams])

  const { email, token } = captured ?? {}
  return email && token ? (
    <VerifyAccount key={captured.key} email={email} token={token} />
  ) : (
    <VerificationRecovery
      email={email}
      message="This verification link is incomplete. Request a new verification email below."
    />
  )
}

export default AccountVerification
