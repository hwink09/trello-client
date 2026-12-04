import { expect, test, vi } from 'vitest'
import axios, { beginSessionChange } from '~/utils/authorizeAxios'

test('concurrent expired requests share one refresh and each retries once', async () => {
  const originalAdapter = axios.defaults.adapter
  const gate = Promise.withResolvers()
  const requests = []
  let refreshed = false
  axios.defaults.adapter = vi.fn(async (config) => {
    requests.push(config.url)
    if (config.url === '/v1/users/refresh_token') {
      await gate.promise
      refreshed = true
      return { status: 204, config }
    }
    if (!refreshed) {
      throw Object.assign(new Error('Fixture access expired'), {
        config,
        response: { status: 410 },
      })
    }
    return { data: config.url, config }
  })

  try {
    const boards = axios.get('/v1/boards')
    const invitations = axios.get('/v1/invitations')
    await vi.waitFor(() => expect(requests).toContain('/v1/users/refresh_token'))
    gate.resolve()
    expect((await Promise.all([boards, invitations])).map(({ data }) => data)).toEqual([
      '/v1/boards',
      '/v1/invitations',
    ])
    expect(requests.filter((path) => path === '/v1/users/refresh_token')).toHaveLength(1)
    expect(requests.filter((path) => path === '/v1/boards')).toHaveLength(2)
    expect(requests.filter((path) => path === '/v1/invitations')).toHaveLength(2)
  } finally {
    gate.resolve()
    axios.defaults.adapter = originalAdapter
  }
})

test('an account switch drains the old refresh while discarding the stale protected request', async () => {
  const originalAdapter = axios.defaults.adapter
  const started = Promise.withResolvers()
  const gate = Promise.withResolvers()
  axios.defaults.adapter = vi.fn(async (config) => {
    if (config.url === '/v1/users/refresh_token') {
      started.resolve()
      await gate.promise
      return { status: 204, config }
    }
    throw Object.assign(new Error('Fixture access expired'), { config, response: { status: 410 } })
  })
  try {
    const oldRequest = axios.get('/v1/boards').catch((error) => error)
    await started.promise
    const changed = vi.fn()
    const switchAccount = beginSessionChange().then(changed)
    expect(changed).not.toHaveBeenCalled()
    gate.resolve()
    await switchAccount
    expect(changed).toHaveBeenCalledOnce()
    expect(await oldRequest).toMatchObject({ code: 'ERR_CANCELED' })
    expect(axios.defaults.adapter).toHaveBeenCalledTimes(2)
  } finally {
    gate.resolve()
    axios.defaults.adapter = originalAdapter
  }
})
