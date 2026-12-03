import { createSlice } from '@reduxjs/toolkit'
import { findCardColumn, selectCurrentActiveBoard } from '~/redux/activeBoard/activeBoardSlice'

const activeCardSlice = createSlice({
  name: 'activeCard',
  initialState: { currentActiveCard: null },
  // Reducers: Nơi xử lí dữ liệu đồng bộ
  reducers: {
    openActiveCard: (state, { payload }) => {
      state.currentActiveCard = { _id: payload._id, boardId: payload.boardId }
    },
    clearAndHideCurrentActiveCard: (state, { payload }) => {
      const card = state.currentActiveCard
      if (!payload || (card?._id === payload._id && card.boardId === payload.boardId)) {
        state.currentActiveCard = null
      }
    },
  },
})

export const { openActiveCard, clearAndHideCurrentActiveCard } = activeCardSlice.actions
// Selector: là nơi dành cho các components bên dưới gọi bằng hook useSelector() để lấy dữ liệu từ state của redux store
export const selectCurrentActiveCard = (state) => {
  const active = state.activeCard.currentActiveCard
  const board = selectCurrentActiveBoard(state)
  if (!active || board?._id !== active.boardId) return null
  const column = findCardColumn(board, active._id)
  return column?.cards.find(({ _id }) => _id === active._id) ?? null
}
// export default activeCardSlice.reducer
export const activeCardReducer = activeCardSlice.reducer
