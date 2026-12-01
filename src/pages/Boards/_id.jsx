import { useEffect } from 'react'
import Alert from '@mui/material/Alert'
import Container from '@mui/material/Container'
import { useDispatch, useSelector } from 'react-redux'
import { useParams } from 'react-router-dom'
import AppBar from '~/components/AppBar/AppBar'
import PageLoadingSpinner from '~/components/Loading/PageLoadingSpinner'
import ActiveCard from '~/components/Modal/ActiveCard/ActiveCard'
import { clearAndHideCurrentActiveCard } from '~/redux/activeCard/activeCardSlice'
import { updateBoardDetailsAPI, updateColumnDetailsAPI, moveCardToDifferentColumnAPI } from '~/apis'
import {
  fetchBoardDetailsAPI,
  updateCurrentActiveBoard,
  selectCurrentActiveBoard,
  selectFailedBoardId,
} from '~/redux/activeBoard/activeBoardSlice'
import BoardBar from './BoardBar/BoardBar'
import BoardContent from './BoardContent/BoardContent'

function Board() {
  const dispatch = useDispatch()
  // Không dùng State của component nữa mà dùng state của Redux
  const board = useSelector(selectCurrentActiveBoard)
  const { boardId } = useParams()
  const failedBoardId = useSelector(selectFailedBoardId)

  useEffect(() => {
    const request = dispatch(fetchBoardDetailsAPI(boardId))
    return () => {
      request.abort()
      dispatch(clearAndHideCurrentActiveCard())
    }
  }, [dispatch, boardId])

  // Update the shared board immediately, then persist the new order through the API.
  const moveColumns = (columns) => {
    const columnOrderIds = columns.map(({ _id }) => _id)
    dispatch(updateCurrentActiveBoard({ ...board, columns, columnOrderIds }))
    updateBoardDetailsAPI(board._id, { columnOrderIds }).catch(() => {})
  }

  const moveCardInTheSameColumn = (cards, columnId) => {
    const cardOrderIds = cards.map(({ _id }) => _id)
    const columns = board.columns.map((column) =>
      column._id === columnId ? { ...column, cards, cardOrderIds } : column,
    )
    dispatch(updateCurrentActiveBoard({ ...board, columns }))
    updateColumnDetailsAPI(columnId, { cardOrderIds }).catch(() => {})
  }

  const moveCardToDifferentColumn = (currentCardId, prevColumnId, nextColumnId, columns) => {
    const previous = columns.find(({ _id }) => _id === prevColumnId)
    const next = columns.find(({ _id }) => _id === nextColumnId)
    if (!previous || !next) return

    dispatch(updateCurrentActiveBoard({ ...board, columns }))
    // The move endpoint updates both orders and the card's column. Placeholder IDs stay local.
    moveCardToDifferentColumnAPI({
      currentCardId,
      prevColumnId,
      prevCardOrderIds: previous.cards
        .filter((card) => !card.FE_PlaceholderCard)
        .map(({ _id }) => _id),
      nextColumnId,
      nextCardOrderIds: next.cardOrderIds,
    }).catch(() => {})
  }

  if (board?._id !== boardId) {
    return failedBoardId === boardId ? (
      <Alert severity="error">Unable to load this board.</Alert>
    ) : (
      <PageLoadingSpinner caption="Loading Board..." />
    )
  }

  return (
    <Container disableGutters maxWidth={false} sx={{ height: '100vh' }}>
      {/* Modal Active Card, check đóng mở dựa trên state isShowModalActiveCard lưu trong redux */}
      <ActiveCard />
      {/* Các thành phần khác của Board */}
      <AppBar />
      <BoardBar board={board} />
      <BoardContent
        key={boardId}
        boardId={boardId}
        columns={board.columns}
        moveColumns={moveColumns}
        moveCardInTheSameColumn={moveCardInTheSameColumn}
        moveCardToDifferentColumn={moveCardToDifferentColumn}
      />
    </Container>
  )
}

export default Board

// Ghi chú từ trước Phase 04 về phiên bản cũ.
// Call api

/**
 * Khi gọi API và xử lí khi đã kéo thả xong xuôi
 * chỉ cần gọi API để cập nhật mảng columnOrderIds của board chứa nó
 * */

// update cho chuẩn dữ liệu state board

//Trường hợp dùng Spread Operator này thì không bị sao bởi vì không dùng push như ở trên làm thay đổi trực tiếp kiểu mở rộng mảng mà chỉ gán lại toàn bộ giá trị của column và columnOrderIds bằng 2 mảng mới.

// Gọi api update Board

/**
 * Khi di chuyển card trong cùng column:
 * chỉ cần gọi API để cập nhật mảng cardOrderIds của column chứa nó
 * */

// update cho chuẩn dữ liệu state board
// Cannot assign to read only property 'card' of object
// Trường họp Immutability ở đây đụng tới giá trị cards đang được coi là read only - (nested object - can thiệp sâu dữ liệu)

// Gọi api update Board

/**
 * Khi di chuyển card sang column khác
 * B1: cập nhật mảng cardOrderIds của Column ban đầu chứa nó (xóa _id của Card ra khỏi mảng)
 * B2: Cập nhật mảnh CardOrderIds của Column tiếp theo (thêm _id của Card vào mảng)
 * B3: Cập nhật lại trường columnId mới của cái card đã kéo
 * => làm một API support riêng
 * */

// update cho chuẩn dữ liệu state board

// Tương tụ đoạn xử lí chỗ hàm moveColumns nên không ảnh hưởng Redux Toolkit Immutability

// Gọi API xử lí phía BE

// Xử lí vấn đề khi kéo card cuối cùng ra khỏi column, column rỗng sẽ có placeholder-card, cần xóa nó đi trước khi gửi cho BE
