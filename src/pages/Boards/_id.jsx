import { useEffect } from 'react'
import Alert from '@mui/material/Alert'
import Button from '@mui/material/Button'
import Container from '@mui/material/Container'
import { useDispatch, useSelector } from 'react-redux'
import { useParams } from 'react-router-dom'
import AppBar from '~/components/AppBar/AppBar'
import PageLoadingSpinner from '~/components/Loading/PageLoadingSpinner'
import ActiveCardDialog from '~/components/Modal/ActiveCard/ActiveCardDialog'
import { clearAndHideCurrentActiveCard } from '~/redux/activeCard/activeCardSlice'
import { selectCurrentUser } from '~/redux/user/userSlice'
import {
  enterBoard,
  fetchBoardDetailsAPI,
  leaveBoard,
  persistBoardOrder,
  selectCurrentActiveBoard,
  selectFailedBoardId,
  selectSavingOrder,
} from '~/redux/activeBoard/activeBoardSlice'
import BoardBar from './BoardBar/BoardBar'
import BoardContent from './BoardContent/BoardContent'

function BoardDetails({ boardId }) {
  const dispatch = useDispatch()
  // Không dùng State của component nữa mà dùng state của Redux
  const board = useSelector(selectCurrentActiveBoard)
  const failedBoardId = useSelector(selectFailedBoardId)
  const savingOrder = useSelector((state) => selectSavingOrder(state, boardId))

  useEffect(() => {
    const request = dispatch(enterBoard(boardId))
    return () => {
      request?.abort()
      dispatch(leaveBoard(boardId))
      dispatch(clearAndHideCurrentActiveCard())
    }
  }, [dispatch, boardId])

  // Giữ một lần lưu thứ tự tại một thời điểm. Nếu thất bại, đọc lại trạng thái đã lưu.
  const persistOrder = (order) => dispatch(persistBoardOrder(boardId, order))

  const moveColumns = (columns) => persistOrder({ columnOrderIds: columns.map(({ _id }) => _id) })

  const realCardIds = (cards) =>
    cards.filter((card) => !card.FE_PlaceholderCard).map(({ _id }) => _id)

  const moveCardInTheSameColumn = (cards, columnId) =>
    persistOrder({ columnId, cardOrderIds: realCardIds(cards) })

  const moveCardToDifferentColumn = (currentCardId, prevColumnId, nextColumnId, columns) => {
    const previous = columns.find(({ _id }) => _id === prevColumnId)
    const next = columns.find(({ _id }) => _id === nextColumnId)
    if (!previous || !next) return

    // Placeholder IDs are only used by the client to drop cards into an empty column.
    return persistOrder({
      currentCardId,
      prevColumnId,
      prevCardOrderIds: realCardIds(previous.cards),
      nextColumnId,
      nextCardOrderIds: realCardIds(next.cards),
    })
  }

  if (failedBoardId === boardId) {
    return (
      <Alert
        severity="error"
        action={<Button onClick={() => dispatch(fetchBoardDetailsAPI(boardId))}>Retry</Button>}
      >
        Unable to load this board.
      </Alert>
    )
  }
  if (board?._id !== boardId) return <PageLoadingSpinner caption="Loading Board..." />

  return (
    <Container disableGutters maxWidth={false} sx={{ height: '100vh' }}>
      {/* Modal Active Card, check đóng mở dựa trên state isShowModalActiveCard lưu trong redux */}
      <ActiveCardDialog />
      {/* Các thành phần khác của Board */}
      <AppBar />
      <BoardBar board={board} />
      <BoardContent
        key={boardId}
        boardId={boardId}
        columns={board.columns}
        savingOrder={savingOrder}
        moveColumns={moveColumns}
        moveCardInTheSameColumn={moveCardInTheSameColumn}
        moveCardToDifferentColumn={moveCardToDifferentColumn}
      />
    </Container>
  )
}

export default function Board() {
  const boardId = useParams().boardId?.toLowerCase()
  const userId = useSelector((state) => selectCurrentUser(state)?._id)
  return <BoardDetails key={`${userId}:${boardId}`} boardId={boardId} />
}
