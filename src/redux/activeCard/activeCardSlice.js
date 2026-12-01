import { createSlice } from '@reduxjs/toolkit'

const activeCardSlice = createSlice({
  name: 'activeCard',
  initialState: { currentActiveCard: null },
  // Reducers: Nơi xử lí dữ liệu đồng bộ
  reducers: {
    openActiveCard: (state, { payload }) => {
      state.currentActiveCard = payload
    },
    clearAndHideCurrentActiveCard: (state) => {
      state.currentActiveCard = null
    },
    updateCurrentActiveCard: (state, { payload }) => {
      if (state.currentActiveCard?._id === payload._id) state.currentActiveCard = payload
    },
  },
})

export const { openActiveCard, clearAndHideCurrentActiveCard, updateCurrentActiveCard } =
  activeCardSlice.actions
// Selector: là nơi dành cho các components bên dưới gọi bằng hook useSelector() để lấy dữ liệu từ state của redux store
export const selectCurrentActiveCard = (state) => state.activeCard.currentActiveCard
// export default activeCardSlice.reducer
export const activeCardReducer = activeCardSlice.reducer
