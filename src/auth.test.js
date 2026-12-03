import { configureStore } from '@reduxjs/toolkit'
import { afterEach, expect, test, vi } from 'vitest'
import { loginUserAPI, userReducer } from '~/redux/user/userSlice'
import axios from '~/utils/authorizeAxios'
import { PASSWORD_RULE, validateNewPassword } from '~/utils/validators'

const defaultAdapter = axios.defaults.adapter
afterEach(() => {
  axios.defaults.adapter = defaultAdapter
})

test('new passwords share the 72-byte boundary in the browser', () => {
  const ascii = 'Aa0' + 'x'.repeat(69)
  const unicode = 'Aa0x' + '\u{1f680}'.repeat(17)
  for (const value of [ascii, unicode]) {
    expect(validateNewPassword(value)).toBe(true)
  }
  for (const value of [ascii + 'x', unicode + 'x', 'Example123\ud800']) {
    expect(typeof validateNewPassword(value)).toBe('string')
  }
  expect(PASSWORD_RULE.test(unicode + 'x')).toBe(true)
})

test('login recovery prefers the machine-readable reason and supports an older API', async () => {
  const store = configureStore({ reducer: { user: userReducer } })
  const login = async (data) => {
    axios.defaults.adapter = vi.fn(async (config) => {
      throw Object.assign(new Error(data.message), { config, response: { status: 406, data } })
    })
    return store.dispatch(loginUserAPI({ email: 'fixture@example.test', password: 'Fixture123' }))
  }
  expect(
    (await login({ code: 'ACCOUNT_VERIFICATION_REQUIRED', message: 'Verify your email.' })).payload,
  ).toEqual({ requiresVerification: true })
  expect((await login({ message: 'Account is not active!' })).payload).toEqual({
    requiresVerification: true,
  })
  expect((await login({ message: 'Email or password is incorrect!' })).payload).toBeUndefined()
})
