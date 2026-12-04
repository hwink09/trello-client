import { toast } from 'react-toastify'
import authorizeAxiosInstance, { getSessionVersion } from '~/utils/authorizeAxios'

/**
 * Tất cả function bên dưới sẽ chỉ request và lấy data luôn, mà không có try catch hay then catch gì để bắt lỗi
 * Lí do vì ở Front-end không cần thiết làm như vậy đối với mọi request và bởi nó sẽ gây ra việc dư thừa code catch lõi quá nhiều
 * Giải pháp clean code gọn gàng là sẽ catch lỗi tập trung tại một nơi bằng cách vận dụng Intercaptors
 * Hiểu đơn giản Intercaptors là cách mà chúng ta đánh chặn vào giữa request hoặc response để xử lí logic mà chúng ta muốn
 */
/** Boards */
export const createNewBoardAPI = async (data) => {
  const res = await authorizeAxiosInstance.post('/v1/boards', data)
  toast.success('New board created successfully')
  return res.data
}

export const fetchBoardsAPI = async (searchPath, { signal } = {}) => {
  const res = await authorizeAxiosInstance.get(`/v1/boards${searchPath}`, { signal })
  return res.data
}

export const updateBoardDetailsAPI = async (boardId, updateData) => {
  const res = await authorizeAxiosInstance.put(`/v1/boards/${boardId}`, updateData)
  return res.data
}

export const moveCardToDifferentColumnAPI = async (updateData) => {
  const res = await authorizeAxiosInstance.put('/v1/boards/supports/moving_card', updateData)
  return res.data
}

/** Columns */
export const createNewColumnAPI = async (newColumnData) => {
  const res = await authorizeAxiosInstance.post('/v1/columns', newColumnData)
  return res.data
}

export const updateColumnDetailsAPI = async (columnId, updateData) => {
  const res = await authorizeAxiosInstance.put(`/v1/columns/${columnId}`, updateData)
  return res.data
}

export const deleteColumnDetailsAPI = async (columnId) => {
  const res = await authorizeAxiosInstance.delete(`/v1/columns/${columnId}`)
  return res.data
}

/** Cards */
export const createNewCardAPI = async (newCardData) => {
  const res = await authorizeAxiosInstance.post('/v1/cards', newCardData)
  return res.data
}

const pendingCardUpdates = new Map()

export const updateCardDetailsAPI = (cardId, updateData, { silent } = {}) => {
  const sessionVersion = getSessionVersion()
  const key = `${sessionVersion}:${cardId}`
  const previous = pendingCardUpdates.get(key)

  const save = async () => {
    const { data } = await authorizeAxiosInstance.put(`/v1/cards/${cardId}`, updateData, {
      _sessionVersion: sessionVersion,
      silent,
    })
    return data
  }

  // The server returns a full card snapshot, so edits to one card must settle in order.
  const request = (previous ? previous.then(save, save) : save()).finally(() => {
    if (pendingCardUpdates.get(key) === request) pendingCardUpdates.delete(key)
  })
  pendingCardUpdates.set(key, request)
  return request
}

export const deleteCardAPI = async (cardId) => {
  const res = await authorizeAxiosInstance.delete(`/v1/cards/${cardId}`)
  return res.data
}

/** Users */
export const registerUserAPI = async (data) => {
  const res = await authorizeAxiosInstance.post('/v1/users/register', data, {
    skipSessionHandling: true,
    silent: true,
  })
  return res.data
}

export const resendVerificationEmailAPI = async (data, { signal } = {}) => {
  const res = await authorizeAxiosInstance.post('/v1/users/resend-verification', data, {
    skipSessionHandling: true,
    silent: true,
    signal,
  })
  return res.data
}

export const verifyUserAPI = async (data) => {
  const res = await authorizeAxiosInstance.put('/v1/users/verify', data, {
    skipSessionHandling: true,
    silent: true,
  })
  return res.data
}

export const inviteUserToBoardAPI = async (data) => {
  const res = await authorizeAxiosInstance.post('/v1/invitations/board', data)
  if (res.status === 200) {
    toast.info('This user already has a pending invitation.')
  } else {
    toast.success('Invitation sent.')
  }
  return res.data
}
