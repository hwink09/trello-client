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

// Ghi chú từ trước Phase 04 về phiên bản cũ.
// Khỏi tạo giá trị của một slice trong redux

// Khơi tạo một Slice trong kho lưu trữ - redux store

// Lưu ý ở đây cần cặp ngoặc nhọn {} cho fuction trong reducer cho dù code bên trong chỉ có 1 dòng - rule của redux

// Ghi chú cũ: // eslint-disable-next-line no-unused-vars

// Action creators are generated for each case reducer function
// Actions: là nơi dành cho các components bên dưới gọi bằng ditpatch() tới nó để cập nhật lại dữ liệu thông qua reducer (chạy đồng bộ)

// File tên acticeCardSlice NHƯNG mình sẽ export một thứ tên là Reducer
