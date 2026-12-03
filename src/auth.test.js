import assert from 'node:assert/strict'
import { env } from 'node:process'
import { after, before, test } from 'node:test'
import { configureStore } from '@reduxjs/toolkit'
import { createServer } from 'vite'
import * as validators from './utils/validators.js'

let vite
let loginUserAPI
let userReducer
let axios

before(async () => {
  env.VITE_API_URL = 'http://localhost:8017'
  vite = await createServer({
    configLoader: 'native',
    optimizeDeps: { noDiscovery: true, include: [] },
    server: { middlewareMode: true, ws: false },
  })
  const user = await vite.ssrLoadModule('/src/redux/user/userSlice.js')
  loginUserAPI = user.loginUserAPI
  userReducer = user.userReducer
  axios = (await vite.ssrLoadModule('/src/utils/authorizeAxios.js')).default
})

after(async () => {
  await vite?.close()
})

test('new passwords share the 72-byte boundary in the browser', () => {
  const ascii = 'Aa0' + 'x'.repeat(69)
  const unicode = 'Aa0x' + '\u{1f680}'.repeat(17)
  for (const value of [ascii, unicode]) {
    assert.equal(validators.validateNewPassword?.(value), true)
  }
  for (const value of [ascii + 'x', unicode + 'x', 'Example123\ud800']) {
    assert.equal(typeof validators.validateNewPassword?.(value), 'string')
  }
  assert.equal(validators.PASSWORD_RULE.test(unicode + 'x'), true)
})

test('login recovery prefers the machine-readable reason and supports an older API', async () => {
  const store = configureStore({ reducer: { user: userReducer } })
  const login = async (data) => {
    axios.defaults.adapter = async (config) => {
      throw Object.assign(new Error(data.message), { config, response: { status: 406, data } })
    }
    return store.dispatch(loginUserAPI({ email: 'fixture@example.test', password: 'Fixture123' }))
  }
  assert.deepEqual(
    (await login({ code: 'ACCOUNT_VERIFICATION_REQUIRED', message: 'Verify your email.' })).payload,
    { requiresVerification: true },
  )
  assert.deepEqual((await login({ message: 'Account is not active!' })).payload, {
    requiresVerification: true,
  })
  assert.equal((await login({ message: 'Email or password is incorrect!' })).payload, undefined)
})
