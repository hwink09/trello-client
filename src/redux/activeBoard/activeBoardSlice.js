import { createSlice, createAsyncThunk } from '@reduxjs/toolkit'
import authorizeAxiosInstance from '~/utils/authorizeAxios'
import { API_ROOT } from '~/utils/constants'
import { mapOrder } from '~/utils/sorts'
import { generatePlaceholderCard } from '~/utils/formatters'

// Các hành động gọi API (bất đồng bộ) và cập nhật dữ liệu vào Redux, dùng Middleware createAsyncThunk đi kèm với extraReducers
// https://redux-toolkit.js.org/api/createAsyncThunk
export const fetchBoardDetailsAPI = createAsyncThunk(
  'activeBoard/fetchBoardDetailsAPI',
  async (boardId, { signal }) => {
    const { data } = await authorizeAxiosInstance.get(`${API_ROOT}/v1/boards/${boardId}`, {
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
  updateCardInBoard,
  updateColumnTitle,
  updateCurrentActiveBoard,
} = activeBoardSlice.actions
export const selectCurrentActiveBoard = (state) => state.activeBoard.currentActiveBoard
export const selectFailedBoardId = (state) => state.activeBoard.failedBoardId
// Cái file tên là activeBoardSlice NHƯNG mình sẽ export một thứ mới tên là Reducer
// export default activeBoardSlice.reducer
export const activeBoardReducer = activeBoardSlice.reducer

// Ghi chú từ trước Phase 04 về phiên bản cũ.
// Khơi tạo giá trị của một cái Slice trong Redux

// axios sẽ trả kết quả về qua property của nó là data

// Khởi tạo một cái Slice trong kho lưu trữ - Redux Store

// Lưu ý ở đây luôn luôn cần một cặp ngoặc nhọn {} cho func trong reducer cho dù code bên trong chỉ có một dòng, đây là rule của Redux

// action.payload là chuẩn đặt tên nhận dữ liệu vào reducer (ở đây gán ra một biến có nghĩa hơn)

// Xử lý dữ liệu nếu cần thiết
// ...

// Update lại dữ liệu của currentActiveBoard

// Update nested data
// https://redux-toolkit.js.org/usage/immer-reducers#updating-nested-data

// Tìm dần từ board -> columns -> cards

// card.title = incommingCard.title
// card['title'] = incommingCard['title']

// action.payload ở đây là res.data trả về ở trên

// Thành viên trong cái board sẽ gộp lại của 2 mảng owners và members

// Sắp xếp thứ tự các column ở đây luôn trước khi đưa xuống bên dưới

// xử lí vấn đề kéo vào một column rỗng

// Update lại dữ liệu của currentActiveBoard

// Actions: Là nơi dành cho các Components bên dưới gọi bằng dispatch() tới nó để cặp nhật lại dữ liệu thông qua reducer(chạy đồng bộ)
// Để ý ở trên thì không thấy properties actions đâu cả, bởi vì những cái action này đơn giản là được thằng redux tạo tự động theo tên của reducer

// Selectors: là nơi dành cho các components bên dưới gọi bằng hook useSelector() để lấy dữ liệu từ trong kho Redux store ra sử dụng
