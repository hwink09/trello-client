import { useEffect, useState, useRef } from 'react'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Dialog from '@mui/material/Dialog'
import DialogActions from '@mui/material/DialogActions'
import DialogContent from '@mui/material/DialogContent'
import DialogTitle from '@mui/material/DialogTitle'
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

function ResendVerification({ getEmail }) {
  const [open, setOpen] = useState(false)
  const [pending, setPending] = useState(false)
  const [retryAt, setRetryAt] = useState(0)
  const [secondsLeft, setSecondsLeft] = useState(0)
  const requestRef = useRef(null)
  const {
    register,
    reset,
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
    timer = window.setTimeout(tick, 1000)
    return () => window.clearTimeout(timer)
  }, [retryAt])

  const showDialog = () => {
    reset({ email: getEmail() || '' })
    setOpen(true)
  }

  const closeDialog = () => {
    if (!requestRef.current) {
      setOpen(false)
    }
  }

  const resend = async ({ email }) => {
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
      await resendVerificationEmailAPI({ email }, { signal: request.signal })
      if (!request.signal.aborted) {
        startCooldown()
        toast.success(
          'If your account requires verification, a verification email will be sent. Please check your inbox and spam folder.',
        )
      }
    } catch (error) {
      if (request.signal.aborted) {
        return
      }
      const status = error.response?.status
      if (status === 429) {
        startCooldown(error.response.headers['retry-after'])
        toast.error('Too many requests. Please wait before trying again.')
      } else if (status === 422) {
        setError('email', { message: EMAIL_RULE_MESSAGE }, { shouldFocus: true })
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

  return (
    <>
      <Button type="button" onClick={showDialog}>
        Resend verification email
      </Button>
      <Dialog
        open={open}
        onClose={closeDialog}
        fullWidth
        maxWidth="xs"
        aria-labelledby="resend-verification-title"
      >
        <DialogTitle id="resend-verification-title">Resend verification email</DialogTitle>
        <Box component="form" noValidate onSubmit={(event) => handleSubmit(resend)(event)}>
          <DialogContent>
            <TextField
              id="resend-verification-email"
              fullWidth
              autoFocus
              autoComplete="email"
              type="email"
              label="Email address"
              error={!!errors.email}
              helperText={errors.email?.message}
              inputRef={inputRef}
              slotProps={{ htmlInput: { readOnly: pending } }}
              {...emailField}
            />
          </DialogContent>
          <DialogActions>
            <Button onClick={closeDialog} disabled={pending}>
              Cancel
            </Button>
            <Button type="submit" variant="contained" loading={pending} disabled={secondsLeft > 0}>
              {secondsLeft > 0 ? `Resend in ${secondsLeft}s` : 'Resend'}
            </Button>
          </DialogActions>
        </Box>
      </Dialog>
    </>
  )
}

export default ResendVerification
