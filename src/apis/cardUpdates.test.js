import assert from 'node:assert/strict'
import { env } from 'node:process'
import { after, before, test } from 'node:test'
import { setImmediate } from 'node:timers/promises'
import { createServer } from 'vite'

let vite
let updateCardDetailsAPI
let axios
let beginSessionChange

before(async () => {
  env.VITE_API_URL = 'http://localhost:8017'
  vite = await createServer({
    configLoader: 'native',
    optimizeDeps: { noDiscovery: true, include: [] },
    server: { middlewareMode: true, ws: false },
  })
  const apis = await vite.ssrLoadModule('/src/apis/index.js')
  updateCardDetailsAPI = apis.updateCardDetailsAPI
  const authorizedClient = await vite.ssrLoadModule('/src/utils/authorizeAxios.js')
  axios = authorizedClient.default
  beginSessionChange = authorizedClient.beginSessionChange
})

after(async () => {
  await vite?.close()
})

function holdFirstResponse(respond = (response) => response) {
  const started = Promise.withResolvers()
  const release = Promise.withResolvers()
  const titles = []
  axios.defaults.adapter = async (config) => {
    const { title } = JSON.parse(config.data)
    titles.push(title)
    const response = { data: { _id: 'card', title }, status: 200, config }
    if (titles.length === 1) {
      started.resolve()
      await release.promise
      return respond(response)
    }
    return response
  }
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
  assert.deepEqual(displayed, ['Earlier', 'Latest'])
  assert.deepEqual(requestsWhileWaiting, ['Earlier'])
})

test('a failed edit lets the next edit to the card proceed', async () => {
  const { started, release } = holdFirstResponse(() => {
    throw new Error('Request failed')
  })
  const first = assert.rejects(updateCardDetailsAPI('card', { title: 'Earlier' }), /Request failed/)
  await started
  const second = updateCardDetailsAPI('card', { title: 'Latest' })
  release()
  await first
  assert.equal((await second).title, 'Latest')
})

test('an edit queued under a previous session is canceled before transmission', async () => {
  const { started, release, titles } = holdFirstResponse()
  const canceled = { code: 'ERR_CANCELED' }
  const first = assert.rejects(updateCardDetailsAPI('card', { title: 'Earlier' }), canceled)
  await started
  const second = updateCardDetailsAPI('card', { title: 'Queued' }).catch((error) => error.code)
  await beginSessionChange()
  release()
  await first
  assert.equal(await second, canceled.code)
  assert.deepEqual(titles, ['Earlier'])
})
