import { useEffect, useRef, useState } from 'react'
import Button from '@mui/material/Button'
import Stack from '@mui/material/Stack'
import TextField from '@mui/material/TextField'
import { useForm } from 'react-hook-form'
import { toast } from 'react-toastify'
import { resendVerificationEmailAPI } from '~/apis'
import { EMAIL_RULE, EMAIL_RULE_MESSAGE, FIELD_REQUIRED_MESSAGE } from '~/utils/validators'

const COOLDOWN_SECONDS = 60

function retryDelay(header, now) {
  if (header && /^\d+$/.test(header.trim())) {
    return Number(header) * 1000
  }
  const date = Date.parse(header)
  return Number.isFinite(date) ? Math.max(0, date - now) : COOLDOWN_SECONDS * 1000
}

function ResendVerification({ email, initialCooldown = false, hidden = false }) {
  const [pending, setPending] = useState(false)
  const [retryAt, setRetryAt] = useState(() =>
    initialCooldown ? Date.now() + COOLDOWN_SECONDS * 1000 : 0,
  )
  const [secondsLeft, setSecondsLeft] = useState(initialCooldown ? COOLDOWN_SECONDS : 0)
  const requestRef = useRef(null)
  const {
    register,
    setError,
    handleSubmit,
    formState: { errors },
  } = useForm({ defaultValues: { email: '' } })
  const { ref: inputRef, ...emailField } = register('email', {
    required: FIELD_REQUIRED_MESSAGE,
    pattern: { value: EMAIL_RULE, message: EMAIL_RULE_MESSAGE },
    setValueAs: (value) => value.trim(),
  })

  useEffect(() => {
    return () => requestRef.current?.abort()
  }, [])

  useEffect(() => {
    if (!retryAt) {
      return
    }
    let timer
    function tick() {
      const remainingMs = Math.max(0, retryAt - Date.now())
      setSecondsLeft(Math.ceil(remainingMs / 1000))
      if (remainingMs) {
        timer = window.setTimeout(tick, remainingMs % 1000 || 1000)
      }
    }
    const remainingMs = Math.max(0, retryAt - Date.now())
    timer = window.setTimeout(tick, remainingMs % 1000 || Math.min(remainingMs, 1000))
    return () => window.clearTimeout(timer)
  }, [retryAt])

  const resend = async (recipient) => {
    const now = Date.now()
    if (requestRef.current || now < retryAt) {
      return
    }

    const request = new AbortController()
    requestRef.current = request
    setPending(true)
    const startCooldown = (retryAfter) => {
      const startedAt = Date.now()
      const delay = retryDelay(retryAfter, startedAt)
      setRetryAt(startedAt + delay)
      setSecondsLeft(Math.ceil(delay / 1000))
    }

    try {
      await resendVerificationEmailAPI({ email: recipient }, { signal: request.signal })
      if (!request.signal.aborted) {
        startCooldown()
        toast.success(
          'Request received. If your account still needs verification, check your inbox and spam folder for an email.',
        )
      }
    } catch (error) {
      if (request.signal.aborted) {
        return
      }
      const status = error.response?.status
      if (status === 429) {
        startCooldown(error.response.headers?.['retry-after'])
        toast.error('Too many requests. Please wait before trying again.')
      } else if (status === 422 && !email) {
        setError('email', { message: EMAIL_RULE_MESSAGE }, { shouldFocus: true })
      } else if (status === 422) {
        toast.error(EMAIL_RULE_MESSAGE)
      } else {
        toast.error('Unable to request a verification email. Please try again.')
      }
    } finally {
      requestRef.current = null
      if (!request.signal.aborted) {
        setPending(false)
      }
    }
  }

  if (hidden) return null

  const button = (
    <Button
      type={email ? 'button' : 'submit'}
      onClick={email ? () => resend(email) : undefined}
      loading={pending}
      disabled={secondsLeft > 0}
    >
      {pending
        ? 'Sending...'
        : secondsLeft > 0
          ? `Resend in ${secondsLeft}s`
          : 'Resend verification email'}
    </Button>
  )

  return email ? (
    button
  ) : (
    <Stack
      component="form"
      noValidate
      onSubmit={(event) => handleSubmit(({ email: recipient }) => resend(recipient))(event)}
      spacing={1}
      sx={{ width: '100%', alignItems: 'center' }}
    >
      <TextField
        id="resend-verification-email"
        fullWidth
        autoComplete="email"
        type="email"
        label="Email address"
        error={!!errors.email}
        helperText={errors.email?.message}
        inputRef={inputRef}
        slotProps={{ htmlInput: { readOnly: pending } }}
        {...emailField}
      />
      {button}
    </Stack>
  )
}

export default ResendVerification
