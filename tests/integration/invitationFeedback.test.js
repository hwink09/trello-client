import { afterEach, expect, test, vi } from 'vitest'
import { toast } from 'react-toastify'
import { inviteUserToBoardAPI } from '~/apis'
import axios from '~/utils/authorizeAxios'

const defaultAdapter = axios.defaults.adapter
afterEach(() => {
  axios.defaults.adapter = defaultAdapter
  vi.restoreAllMocks()
})

test('distinguishes an invitation created by this request from an existing pending one', async () => {
  const success = vi.spyOn(toast, 'success')
  const info = vi.spyOn(toast, 'info')
  const data = { _id: 'same-invitation' }
  const request = { inviteeEmail: 'fixture@example.test', boardId: 'fixture-board' }
  axios.defaults.adapter = vi
    .fn()
    .mockImplementationOnce(async (config) => ({ config, data, status: 201 }))
    .mockImplementationOnce(async (config) => ({ config, data, status: 200 }))
  expect(await inviteUserToBoardAPI(request)).toEqual(data)
  expect(await inviteUserToBoardAPI(request)).toEqual(data)
  expect(success).toHaveBeenCalledExactlyOnceWith('Invitation sent.')
  expect(info).toHaveBeenCalledExactlyOnceWith('This user already has a pending invitation.')
})
