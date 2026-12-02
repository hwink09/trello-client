import { createSlice, createAsyncThunk } from '@reduxjs/toolkit'
import authorizeAxiosInstance from '~/utils/authorizeAxios'
import { mapOrder } from '~/utils/sorts'
import { generatePlaceholderCard } from '~/utils/formatters'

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
)

const activeBoardSlice = createSlice({
  name: 'activeBoard',
  initialState: { currentActiveBoard: null, requestId: null, failedBoardId: null },
  // Reducers: Nơi xử lý dữ liệu đồng bộ
  reducers: {
    updateCurrentActiveBoard: (state, { payload }) => {
      state.currentActiveBoard = payload
    },
    addColumnToBoard: (state, { payload: column }) => {
      const board = state.currentActiveBoard
      if (board?._id !== column.boardId) return
      const placeholder = generatePlaceholderCard(column)
      board.columns.push({ ...column, cards: [placeholder], cardOrderIds: [placeholder._id] })
      board.columnOrderIds.push(column._id)
    },
    removeColumnFromBoard: (state, { payload: columnId }) => {
      const board = state.currentActiveBoard
      if (!board) return
      board.columns = board.columns.filter(({ _id }) => _id !== columnId)
      board.columnOrderIds = board.columnOrderIds.filter((id) => id !== columnId)
    },
    updateColumnTitle: (state, { payload: { columnId, title } }) => {
      const column = state.currentActiveBoard?.columns.find(({ _id }) => _id === columnId)
      if (column) column.title = title
    },
    addCardToBoard: (state, { payload: card }) => {
      const column = state.currentActiveBoard?.columns.find(({ _id }) => _id === card.columnId)
      if (!column) return
      column.cards = [...column.cards.filter((item) => !item.FE_PlaceholderCard), card]
      column.cardOrderIds = column.cards.map(({ _id }) => _id)
    },
    removeCardFromBoard: (state, { payload: { columnId, cardId } }) => {
      const column = state.currentActiveBoard?.columns.find(({ _id }) => _id === columnId)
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
      const column = state.currentActiveBoard?.columns.find(({ _id }) => _id === payload.columnId)
      const card = column?.cards.find(({ _id }) => _id === payload._id)
      if (card) Object.assign(card, payload)
    },
  },
  // ExtraReducers: Nơi xử lý dữ liệu bất đồng bộ
  extraReducers: (builder) => {
    builder
      .addCase(fetchBoardDetailsAPI.pending, (state, { meta }) => {
        state.requestId = meta.requestId
        state.failedBoardId = null
      })
      .addCase(fetchBoardDetailsAPI.fulfilled, (state, { meta, payload: board }) => {
        // A response from the previous board must not replace the one being opened.
        if (state.requestId !== meta.requestId) return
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
          columnOrderIds: board.columnOrderIds ?? [],
          columns,
          FE_allUsers: [...(board.owners ?? []), ...(board.members ?? [])],
        }
        state.requestId = null
      })
      .addCase(fetchBoardDetailsAPI.rejected, (state, { meta }) => {
        if (state.requestId !== meta.requestId) return
        state.requestId = null
        if (!meta.aborted) state.failedBoardId = meta.arg
      })
  },
})

export const {
  addCardToBoard,
  addColumnToBoard,
  removeColumnFromBoard,
  removeCardFromBoard,
  updateCardInBoard,
  updateColumnTitle,
  updateCurrentActiveBoard,
} = activeBoardSlice.actions
export const selectCurrentActiveBoard = (state) => state.activeBoard.currentActiveBoard
export const selectFailedBoardId = (state) => state.activeBoard.failedBoardId
// Cái file tên là activeBoardSlice NHƯNG mình sẽ export một thứ mới tên là Reducer
// export default activeBoardSlice.reducer
export const activeBoardReducer = activeBoardSlice.reducer
