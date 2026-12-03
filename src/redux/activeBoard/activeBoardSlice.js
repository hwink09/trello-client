import { createSlice, createAsyncThunk } from '@reduxjs/toolkit'
import { moveCardToDifferentColumnAPI, updateBoardDetailsAPI, updateColumnDetailsAPI } from '~/apis'
import authorizeAxiosInstance, { getSessionVersion } from '~/utils/authorizeAxios'
import { mapOrder } from '~/utils/sorts'
import { generatePlaceholderCard } from '~/utils/formatters'
import { applyBoardOrder } from './boardOrder'

const emptyView = {
  viewedBoardId: null,
  currentActiveBoard: null,
  requestId: null,
  failedBoardId: null,
  changesDuringLoad: [],
}

export const findCardColumn = (board, cardId) =>
  board?.columns.find(({ cards }) => cards.some(({ _id }) => _id === cardId))

function recordBoardChange(state, name, payload) {
  if (state.requestId) state.changesDuringLoad.push({ name, payload })
}

// Các hành động gọi API (bất đồng bộ) và cập nhật dữ liệu vào Redux, dùng Middleware createAsyncThunk đi kèm với extraReducers
// https://redux-toolkit.js.org/api/createAsyncThunk
export const fetchBoardDetailsAPI = createAsyncThunk(
  'activeBoard/fetchBoardDetailsAPI',
  async (boardId, { signal }) => {
    const { data } = await authorizeAxiosInstance.get(`/v1/boards/${boardId}`, {
      signal,
    })
    return data
  },
  {
    condition: (boardId, { getState }) => getState().activeBoard.viewedBoardId === boardId,
  },
)

const saveBoardOrder = createAsyncThunk(
  'activeBoard/saveBoardOrder',
  async ({ boardId, order }) => {
    if ('columnOrderIds' in order) {
      await updateBoardDetailsAPI(boardId, order)
    } else if ('nextColumnId' in order) {
      await moveCardToDifferentColumnAPI(order)
    } else {
      await updateColumnDetailsAPI(order.columnId, { cardOrderIds: order.cardOrderIds })
    }
  },
)

const activeBoardSlice = createSlice({
  name: 'activeBoard',
  initialState: { ...emptyView, pendingOrders: {} },
  // Reducers: Nơi xử lý dữ liệu đồng bộ
  reducers: {
    openBoard: (state, { payload: boardId }) => {
      if (state.viewedBoardId !== boardId) {
        Object.assign(state, emptyView, { viewedBoardId: boardId })
      }
    },
    leaveBoard: (state, { payload: boardId }) => {
      if (state.viewedBoardId === boardId) Object.assign(state, emptyView)
    },
    addColumnToBoard: (state, { payload: column }) => {
      if (state.viewedBoardId !== column.boardId) return
      recordBoardChange(state, 'addColumnToBoard', column)
      const board = state.currentActiveBoard
      if (!board || board.columns.some(({ _id }) => _id === column._id)) return
      const placeholder = generatePlaceholderCard(column)
      board.columns.push({ ...column, cards: [placeholder], cardOrderIds: [placeholder._id] })
      board.columnOrderIds.push(column._id)
    },
    removeColumnFromBoard: (state, { payload }) => {
      if (state.viewedBoardId !== payload.boardId) return
      recordBoardChange(state, 'removeColumnFromBoard', payload)
      const { columnId } = payload
      const board = state.currentActiveBoard
      if (!board) return
      board.columns = board.columns.filter(({ _id }) => _id !== columnId)
      board.columnOrderIds = board.columnOrderIds.filter((id) => id !== columnId)
    },
    updateColumnTitle: (state, { payload }) => {
      if (state.viewedBoardId !== payload.boardId) return
      recordBoardChange(state, 'updateColumnTitle', payload)
      const { columnId, title } = payload
      const column = state.currentActiveBoard?.columns.find(({ _id }) => _id === columnId)
      if (column) column.title = title
    },
    addCardToBoard: (state, { payload: card }) => {
      if (state.viewedBoardId !== card.boardId) return
      recordBoardChange(state, 'addCardToBoard', card)
      const column = state.currentActiveBoard?.columns.find(({ _id }) => _id === card.columnId)
      if (!column || findCardColumn(state.currentActiveBoard, card._id)) return
      column.cards = [...column.cards.filter((item) => !item.FE_PlaceholderCard), card]
      column.cardOrderIds = column.cards.map(({ _id }) => _id)
    },
    removeCardFromBoard: (state, { payload }) => {
      if (state.viewedBoardId !== payload.boardId) return
      recordBoardChange(state, 'removeCardFromBoard', payload)
      const { cardId } = payload
      const column = findCardColumn(state.currentActiveBoard, cardId)
      if (!column) return
      column.cards = column.cards.filter(({ _id }) => _id !== cardId)
      column.cardOrderIds = column.cardOrderIds.filter((id) => id !== cardId)
      if (!column.cards.length) {
        const placeholder = generatePlaceholderCard(column)
        column.cards = [placeholder]
        column.cardOrderIds = [placeholder._id]
      }
    },
    updateCardInBoard: (state, { payload }) => {
      if (state.viewedBoardId !== payload.boardId) return
      recordBoardChange(state, 'updateCardInBoard', payload)
      const column = findCardColumn(state.currentActiveBoard, payload._id)
      // An edit response can describe the card before a move. The board owns its location.
      if (column) {
        column.cards = column.cards.map((card) =>
          card._id === payload._id ? { ...card, ...payload, columnId: column._id } : card,
        )
      }
    },
  },
  // ExtraReducers: Nơi xử lý dữ liệu bất đồng bộ
  extraReducers: (builder) => {
    builder
      .addCase(fetchBoardDetailsAPI.pending, (state, { meta }) => {
        state.requestId = meta.requestId
        state.failedBoardId = null
        state.changesDuringLoad = []
      })
      .addCase(fetchBoardDetailsAPI.fulfilled, (state, { meta, payload: board }) => {
        // A response from the previous board must not replace the one being opened.
        if (state.requestId !== meta.requestId || state.viewedBoardId !== board._id) return
        const columns = mapOrder(board.columns ?? [], board.columnOrderIds ?? [], '_id').map(
          (column) => {
            if (column.cards?.length) {
              return { ...column, cards: mapOrder(column.cards, column.cardOrderIds ?? [], '_id') }
            }
            const placeholder = generatePlaceholderCard(column)
            return { ...column, cards: [placeholder], cardOrderIds: [placeholder._id] }
          },
        )
        state.currentActiveBoard = {
          ...board,
          columnOrderIds: [...(board.columnOrderIds ?? [])],
          columns,
          FE_allUsers: [...(board.owners ?? []), ...(board.members ?? [])],
        }
        state.requestId = null
        // Keep successful local mutations that arrived after this read started.
        for (const { name, payload } of state.changesDuringLoad) {
          activeBoardSlice.caseReducers[name](state, { payload })
        }
        state.changesDuringLoad = []
      })
      .addCase(fetchBoardDetailsAPI.rejected, (state, { meta }) => {
        if (state.requestId !== meta.requestId) return
        state.requestId = null
        state.changesDuringLoad = []
        if (!meta.aborted) {
          state.currentActiveBoard = null
          state.failedBoardId = meta.arg
        }
      })
      .addCase(saveBoardOrder.pending, (state, { meta }) => {
        const { boardId, updatedBoard } = meta.arg
        state.pendingOrders[boardId] = meta.requestId
        state.currentActiveBoard = updatedBoard
      })
      .addMatcher(saveBoardOrder.settled, (state, { meta }) => {
        const { boardId } = meta.arg
        if (state.pendingOrders[boardId] === meta.requestId) delete state.pendingOrders[boardId]
      })
  },
})

export const {
  addCardToBoard,
  addColumnToBoard,
  leaveBoard,
  removeColumnFromBoard,
  removeCardFromBoard,
  updateCardInBoard,
  updateColumnTitle,
} = activeBoardSlice.actions
const { openBoard } = activeBoardSlice.actions
export const selectCurrentActiveBoard = (state) => state.activeBoard.currentActiveBoard
export const selectFailedBoardId = (state) => state.activeBoard.failedBoardId
export const selectSavingOrder = ({ activeBoard }, boardId) =>
  Boolean(
    Object.hasOwn(activeBoard.pendingOrders, boardId) ||
    (activeBoard.viewedBoardId === boardId &&
      activeBoard.requestId &&
      activeBoard.currentActiveBoard),
  )

export const enterBoard = (boardId) => (dispatch, getState) => {
  dispatch(openBoard(boardId))
  // If the user returns during a save, read the board after the write settles.
  const state = getState().activeBoard
  if (!Object.hasOwn(state.pendingOrders, boardId) && !state.requestId) {
    return dispatch(fetchBoardDetailsAPI(boardId))
  }
}

export const persistBoardOrder = (boardId, order) => (dispatch, getState) => {
  const state = getState().activeBoard
  if (
    state.currentActiveBoard?._id !== boardId ||
    state.pendingOrders[boardId] ||
    state.requestId ||
    state.failedBoardId
  ) {
    return
  }
  const updatedBoard = applyBoardOrder(state.currentActiveBoard, order)
  if (!updatedBoard) return

  const sessionVersion = getSessionVersion()
  return dispatch(saveBoardOrder({ boardId, order, updatedBoard })).then(async (result) => {
    const view = getState().activeBoard
    if (
      sessionVersion === getSessionVersion() &&
      view.viewedBoardId === boardId &&
      !view.pendingOrders[boardId] &&
      !view.requestId &&
      (saveBoardOrder.rejected.match(result) || !view.currentActiveBoard)
    ) {
      // A failed response can still mean the write committed. Recover from the persisted order.
      await dispatch(fetchBoardDetailsAPI(boardId))
    }
    return result
  })
}
// Cái file tên là activeBoardSlice NHƯNG mình sẽ export một thứ mới tên là Reducer
// export default activeBoardSlice.reducer
export const activeBoardReducer = activeBoardSlice.reducer
