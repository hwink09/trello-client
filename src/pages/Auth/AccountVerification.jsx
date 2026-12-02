import { useEffect, useRef, useState } from 'react'
import Alert from '@mui/material/Alert'
import Button from '@mui/material/Button'
import Card from '@mui/material/Card'
import Stack from '@mui/material/Stack'
import Typography from '@mui/material/Typography'
import { createSearchParams, Link, Navigate, useSearchParams } from 'react-router-dom'
import { toast } from 'react-toastify'
import AuthLayout from '~/components/Auth/AuthLayout'
import ResendVerification from '~/components/Auth/ResendVerification'
import PageLoadingSpinner from '~/components/Loading/PageLoadingSpinner'
import { verifyUserAPI } from '~/apis'

function VerificationRecovery({ email, message, canResend = false }) {
  return (
    <AuthLayout>
      <Card sx={{ width: '100%', maxWidth: 380, mt: { xs: '3em', sm: '6em' }, p: 2 }}>
        <Stack spacing={2}>
          <Typography component="h1" variant="h6">
            Account verification
          </Typography>
          <Alert severity="error">{message}</Alert>
          <Stack sx={{ alignItems: 'center' }}>
            {canResend && <ResendVerification getEmail={() => email} />}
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
          const { status: statusCode, data } = error.response ?? {}
          if (
            statusCode === 422 ||
            (statusCode === 406 && data?.message === 'Verification token is invalid or expired!')
          ) {
            setStatus('invalid')
          } else if (statusCode === 404 || statusCode === 406) {
            setStatus('unusable')
          } else {
            setStatus('failed')
          }
        }
      },
    )
    return () => {
      // A response for a previous verification link must not redirect the current page.
      active = false
    }
  }, [email, token])

  if (status === 'pending') {
    return <PageLoadingSpinner caption="Verifying your account..." />
  }
  if (status === 'verified') {
    return <Navigate to={`/login?${createSearchParams({ verifiedEmail: email })}`} replace />
  }

  const message =
    status === 'failed'
      ? 'Unable to verify your account right now. Try opening the link again.'
      : 'This verification link can no longer be used. If you already verified your account, log in.'
  return <VerificationRecovery email={email} message={message} canResend={status === 'invalid'} />
}

function AccountVerification() {
  const [searchParams] = useSearchParams()
  const email = searchParams.get('email')?.trim()
  const token = searchParams.get('token')?.trim()

  return email && token ? (
    <VerifyAccount key={JSON.stringify([email, token])} email={email} token={token} />
  ) : (
    <VerificationRecovery
      email={email}
      message="This verification link is incomplete. Request a new verification email below."
      canResend
    />
  )
}

export default AccountVerification
