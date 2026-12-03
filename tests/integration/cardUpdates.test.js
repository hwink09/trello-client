import { setImmediate } from 'node:timers/promises'
import { afterEach, expect, test, vi } from 'vitest'
import { updateCardDetailsAPI } from '~/apis'
import axios, { beginSessionChange } from '~/utils/authorizeAxios'

const defaultAdapter = axios.defaults.adapter
afterEach(() => {
  axios.defaults.adapter = defaultAdapter
})

function holdFirstResponse(respond = (response) => response) {
  const started = Promise.withResolvers()
  const release = Promise.withResolvers()
  const titles = []
  axios.defaults.adapter = vi.fn(async (config) => {
    const { title } = JSON.parse(config.data)
    titles.push(title)
    const response = { data: { _id: 'card', title }, status: 200, config }
    if (titles.length === 1) {
      started.resolve()
      await release.promise
      return respond(response)
    }
    return response
  })
  return { started: started.promise, release: release.resolve, titles }
}

test('the latest edit is applied after an earlier slow response', async () => {
  const { started, release, titles } = holdFirstResponse()
  const displayed = []
  const first = updateCardDetailsAPI('card', { title: 'Earlier' }).then(({ title }) =>
    displayed.push(title),
  )
  await started
  const second = updateCardDetailsAPI('card', { title: 'Latest' }).then(({ title }) =>
    displayed.push(title),
  )
  await setImmediate()
  const requestsWhileWaiting = titles.slice()
  release()
  await Promise.all([first, second])
  expect(displayed).toEqual(['Earlier', 'Latest'])
  expect(requestsWhileWaiting).toEqual(['Earlier'])
})

test('a failed edit lets the next edit to the card proceed', async () => {
  const { started, release } = holdFirstResponse(() => {
    throw new Error('Request failed')
  })
  const first = expect(updateCardDetailsAPI('card', { title: 'Earlier' })).rejects.toThrow(
    'Request failed',
  )
  await started
  const second = updateCardDetailsAPI('card', { title: 'Latest' })
  release()
  await first
  expect((await second).title).toBe('Latest')
})

test('an edit queued under a previous session is canceled before transmission', async () => {
  const { started, release, titles } = holdFirstResponse()
  const canceled = { code: 'ERR_CANCELED' }
  const first = expect(updateCardDetailsAPI('card', { title: 'Earlier' })).rejects.toMatchObject(
    canceled,
  )
  await started
  const second = updateCardDetailsAPI('card', { title: 'Queued' }).catch((error) => error.code)
  await beginSessionChange()
  release()
  await first
  expect(await second).toBe(canceled.code)
  expect(titles).toEqual(['Earlier'])
})
