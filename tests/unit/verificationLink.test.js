import { expect, test } from 'vitest'
import { readVerificationLink } from '~/utils/verificationLink'

test('captures a legacy verification link and removes every sensitive query field', () => {
  const original = '?token=fixture-token&email=a%2Bb%40example.test&token=extra&keep=1'
  const link = readVerificationLink(original)
  expect(link).toMatchObject({ email: 'a+b@example.test', token: 'fixture-token' })
  expect(link.remainingParams.toString()).toBe('keep=1')
  expect(readVerificationLink('?' + link.remainingParams)).toBeNull()
})

test('an incomplete or malformed verification link can recover through the email form', () => {
  const link = readVerificationLink('?email=invalid&other=1')
  expect(link.email).toBeUndefined()
  expect(link.token).toBeUndefined()
  expect(link.remainingParams.toString()).toBe('other=1')
})
