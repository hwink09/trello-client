import { EMAIL_RULE } from '~/utils/validators'

export function readVerificationLink(search) {
  const remainingParams = new URLSearchParams(search)
  if (!remainingParams.has('email') && !remainingParams.has('token')) return null

  const email = remainingParams.get('email')?.trim()
  const token = remainingParams.get('token')?.trim()
  remainingParams.delete('email')
  remainingParams.delete('token')
  return { email: EMAIL_RULE.test(email ?? '') ? email : undefined, token, remainingParams }
}
