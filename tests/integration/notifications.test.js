import { configureStore } from '@reduxjs/toolkit'
import { afterEach, expect, test, vi } from 'vitest'
import {
  markNotificationsRead,
  notificationsReducer,
  updateBoardInvitationAPI,
} from '~/redux/notifications/notificationsSlice'
import { subscribeToInvitations } from '~/components/AppBar/Notifications/subscribeToInvitations'
import axios from '~/utils/authorizeAxios'

const defaultAdapter = axios.defaults.adapter
afterEach(() => {
  axios.defaults.adapter = defaultAdapter
})

const invite = (_id, inviteeId = 'recipient') => ({
  _id,
  inviteeId,
  createdAt: 100,
  updatedAt: null,
  board: { title: 'Fixture board' },
  boardInvitation: { status: 'PENDING', boardId: 'board' },
})

function setup() {
  const store = configureStore({ reducer: { notifications: notificationsReducer } })
  const handlers = new Map()
  const socket = {
    on: (event, handler) => handlers.set(event, handler),
    off: (event) => handlers.delete(event),
    connect: vi.fn(),
    disconnect: vi.fn(),
  }
  const requests = []
  axios.defaults.adapter = (config) =>
    new Promise((resolve, reject) => {
      requests.push({
        config,
        resolve: (data) => resolve({ data, config }),
        reject: () => reject(Object.assign(new Error('offline'), { config })),
      })
    })
  return {
    socket,
    handlers,
    requests,
    dispatch: store.dispatch,
    state: () => store.getState().notifications,
    subscribe: (userId = 'recipient') =>
      subscribeToInvitations({ userId, dispatch: store.dispatch, socket }),
    receive: (row) => handlers.get('BE_USER_INVITED_TO_BOARD')(row),
  }
}

test('initializes the recipient before connecting and merges startup events into a delayed list', async () => {
  const fixture = setup()
  const row = invite('new')
  fixture.socket.connect.mockImplementationOnce(() => {
    fixture.receive(row)
    fixture.handlers.get('connect')()
  })
  const subscription = fixture.subscribe()
  expect(fixture.state().currentNotifications).toEqual([row])
  expect(fixture.state().hasUnread).toBe(true)
  fixture.dispatch(markNotificationsRead())
  fixture.receive(row)
  fixture.receive(invite('wrong-recipient', 'someone-else'))
  expect(fixture.state().hasUnread).toBe(false)
  await vi.waitFor(() => expect(fixture.requests).toHaveLength(1))
  fixture.requests[0].resolve([invite('older')])
  await vi.waitFor(() => expect(fixture.state().status).toBe('ready'))
  expect(
    fixture
      .state()
      .currentNotifications.map(({ _id }) => _id)
      .sort(),
  ).toEqual(['new', 'older'])
  subscription.stop()
  expect(fixture.handlers.size).toBe(0)
  expect(fixture.socket.disconnect).toHaveBeenCalledOnce()
})

test('keeps invitations after a failed list and refreshes on retry and on reconnect', async () => {
  const fixture = setup()
  const subscription = fixture.subscribe()
  expect(fixture.state().status).toBe('loading')
  fixture.receive(invite('seen'))
  await vi.waitFor(() => expect(fixture.requests).toHaveLength(1))
  fixture.requests[0].reject()
  await vi.waitFor(() => expect(fixture.state().status).toBe('error'))
  expect(fixture.state().currentNotifications).toHaveLength(1)
  const retry = subscription.refresh()
  await vi.waitFor(() => expect(fixture.requests).toHaveLength(2))
  fixture.requests[1].resolve([invite('seen')])
  await retry
  fixture.dispatch(markNotificationsRead())
  fixture.handlers.get('connect')()
  await vi.waitFor(() => expect(fixture.requests).toHaveLength(3))
  fixture.requests[2].resolve([invite('missed')])
  await vi.waitFor(() => expect(fixture.state().status).toBe('ready'))
  expect(fixture.state().currentNotifications).toEqual([invite('missed')])
  expect(fixture.state().hasUnread).toBe(true)
  subscription.stop()
})

test('keeps a newer reply over a concurrent stale list and ignores a late reply from the old account', async () => {
  const fixture = setup()
  const row = invite('pending')
  const subscription = fixture.subscribe()
  fixture.receive(row)
  const accept = () =>
    fixture.dispatch(
      updateBoardInvitationAPI({ status: 'ACCEPTED', invitationId: row._id, userId: 'recipient' }),
    )
  const reply = accept()
  await vi.waitFor(() => expect(fixture.requests).toHaveLength(2))
  fixture.requests
    .find(({ config }) => config.method === 'put')
    .resolve({
      ...row,
      updatedAt: 200,
      boardInvitation: { ...row.boardInvitation, status: 'ACCEPTED' },
    })
  await reply
  fixture.requests.find(({ config }) => config.method === 'get').resolve([row])
  await vi.waitFor(() => expect(fixture.state().status).toBe('ready'))
  expect(fixture.state().currentNotifications).toEqual([
    { ...row, updatedAt: 200, boardInvitation: { ...row.boardInvitation, status: 'ACCEPTED' } },
  ])
  const lateReply = fixture.dispatch(
    updateBoardInvitationAPI({
      status: 'ACCEPTED',
      invitationId: 'old-request',
      userId: 'recipient',
    }),
  )
  await vi.waitFor(() => expect(fixture.requests).toHaveLength(3))
  subscription.stop()
  const next = fixture.subscribe('next-recipient')
  fixture.requests[2].resolve(row)
  await lateReply
  expect(fixture.state().currentNotifications).toEqual([])
  expect(fixture.state().hasUnread).toBe(false)
  expect(fixture.state().pendingInvitations).toEqual({})
  expect((await accept()).meta.condition).toBe(true)
  next.stop()
})

test('aborts a list on teardown and ignores its response after a different user initializes', async () => {
  const fixture = setup()
  const previous = fixture.subscribe()
  await vi.waitFor(() => expect(fixture.requests).toHaveLength(1))
  previous.stop()
  expect(fixture.requests[0].config.signal.aborted).toBe(true)

  const current = fixture.subscribe('other-user')
  await vi.waitFor(() => expect(fixture.requests).toHaveLength(2))
  fixture.requests[0].resolve([invite('old')])
  fixture.requests[1].resolve([invite('current', 'other-user')])
  await vi.waitFor(() => expect(fixture.state().status).toBe('ready'))
  expect(fixture.state().currentNotifications).toEqual([invite('current', 'other-user')])
  current.stop()
})
