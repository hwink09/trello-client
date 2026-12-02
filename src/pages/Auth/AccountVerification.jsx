import { useEffect, useRef, useState } from 'react'
import Alert from '@mui/material/Alert'
import { createSearchParams, Navigate, useSearchParams } from 'react-router-dom'
import PageLoadingSpinner from '~/components/Loading/PageLoadingSpinner'
import { verifyUserAPI } from '~/apis'

function VerifyAccount({ email, token }) {
  const [status, setStatus] = useState('pending')
  const requestRef = useRef(null)

  useEffect(() => {
    let active = true
    requestRef.current ??= verifyUserAPI({ email, token })
    requestRef.current.then(
      () => {
        if (active) setStatus('verified')
      },
      () => {
        if (active) setStatus('failed')
      },
    )
    return () => {
      // A response for a previous verification link must not redirect the current page.
      active = false
    }
  }, [email, token])

  if (status === 'failed') return <Alert severity="error">Unable to verify your account.</Alert>
  if (status === 'pending') return <PageLoadingSpinner caption="Verifying your account..." />

  return <Navigate to={`/login?${createSearchParams({ verifiedEmail: email })}`} replace />
}

function AccountVerification() {
  const [searchParams] = useSearchParams()
  const email = searchParams.get('email')
  const token = searchParams.get('token')

  return email && token ? (
    <VerifyAccount key={JSON.stringify([email, token])} email={email} token={token} />
  ) : (
    <Navigate to="/404" />
  )
}

export default AccountVerification
