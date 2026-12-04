import { useState } from 'react'
import { toast } from 'react-toastify'
import { useConfirm } from 'material-ui-confirm'

import Button from '@mui/material/Button'
import IconButton from '@mui/material/IconButton'
import Box from '@mui/material/Box'
import Menu from '@mui/material/Menu'
import MenuItem from '@mui/material/MenuItem'
import Divider from '@mui/material/Divider'
import ListItemText from '@mui/material/ListItemText'
import ListItemIcon from '@mui/material/ListItemIcon'
import TextField from '@mui/material/TextField'
import ArrowBackIcon from '@mui/icons-material/ArrowBack'
import ArrowForwardIcon from '@mui/icons-material/ArrowForward'
import ExpandMore from '@mui/icons-material/ExpandMore'
import Tooltip from '@mui/material/Tooltip'
import DeleteForeverIcon from '@mui/icons-material/DeleteForever'
import AddCardIcon from '@mui/icons-material/AddCard'
import CloseIcon from '@mui/icons-material/Close'
import DragHandleIcon from '@mui/icons-material/DragHandle'
import ListCards from './ListCards/ListCards'
import { useSortable } from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'

import { createNewCardAPI, deleteColumnDetailsAPI, updateColumnDetailsAPI } from '~/apis'
import {
  addCardToBoard,
  persistBoardOrder,
  removeColumnFromBoard,
  selectCurrentActiveBoard,
  selectSavingOrder,
  updateColumnTitle,
} from '~/redux/activeBoard/activeBoardSlice'
import { useDispatch, useSelector } from 'react-redux'
import ToggleFocusInput from '~/components/Form/ToggleFocusInput'
import { columnMoveOrder } from '~/redux/activeBoard/boardOrder'

function Column({ column, overlay = false }) {
  const dispatch = useDispatch()
  const board = useSelector(selectCurrentActiveBoard)
  const savingOrder = useSelector((state) => selectSavingOrder(state, column.boardId))
  const moveLeft = board && columnMoveOrder(board.columns, column._id, -1)
  const moveRight = board && columnMoveOrder(board.columns, column._id, 1)

  const [openNewCardForm, setOpenNewCardForm] = useState(false)
  const [newCardTitle, setNewCardTitle] = useState('')

  const toggleOpenNewCardForm = () => setOpenNewCardForm((open) => !open)

  const [creatingCard, setCreatingCard] = useState(false)
  const [deletingColumn, setDeletingColumn] = useState(false)
  const addNewCard = async () => {
    if (creatingCard) return
    if (!newCardTitle.trim()) {
      toast.error('Please Enter Card Title!')
      return
    }

    setCreatingCard(true)
    try {
      const card = await createNewCardAPI({
        title: newCardTitle.trim(),
        boardId: column.boardId,
        columnId: column._id,
      })
      dispatch(addCardToBoard(card))
      setOpenNewCardForm(false)
      setNewCardTitle('')
    } catch {
      // Axios displays the request error. Keep the form open for retry.
    } finally {
      setCreatingCard(false)
    }
  }

  const confirm = useConfirm()
  const handleDeleteColumn = async () => {
    if (deletingColumn) return
    setDeletingColumn(true)
    try {
      const { confirmed } = await confirm({
        title: 'Delete column?',
        description: 'This permanently deletes the column and all its cards.',
      })
      if (!confirmed) return
      const { deleteResult } = await deleteColumnDetailsAPI(column._id)
      dispatch(removeColumnFromBoard({ boardId: column.boardId, columnId: column._id }))
      toast.success(deleteResult)
    } catch {
      // Keep the column visible if deletion fails.
    } finally {
      setDeletingColumn(false)
    }
  }

  const onUpdateColumnTitle = async (title) => {
    await updateColumnDetailsAPI(column._id, { title })
    dispatch(updateColumnTitle({ boardId: column.boardId, columnId: column._id, title }))
  }

  const {
    attributes,
    listeners,
    setNodeRef,
    setActivatorNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({
    id: overlay ? `overlay-${column._id}` : column._id,
    disabled: { draggable: overlay, droppable: overlay },
    data: { ...column, emptyColumn: column.cards.every((card) => card.FE_PlaceholderCard) },
  })
  const { onKeyDown, ...pointerListeners } = listeners ?? {}

  const dndKitColumnStyles = {
    // Translate keeps the dragged column from stretching to match the target.
    // touchAction: 'none',
    // Nếu sử dụng CSS.Transform như docs sẽ bị lõi kiểu stretch
    // https://github.com/clauderic/dnd-kit/issues/117
    transform: CSS.Translate.toString(transform),
    transition,
    // Use the full board height for drops while keeping drag listeners on the visible column.
    // Chiều cao phải luôn max 100% vì nếu không sẽ bị lỗi lúc kéo column ngắn qua column dài thì phải kéo ở khu vực giữa rất khó chịu. Lưu ý lúc này phải kết hợp với {...pointerListeners} nằm ở Box chứ không phải div ngoài cùng để tránh trường hợp kéo vào vùng xung quanh
    height: '100%',
    opacity: isDragging ? 0.7 : undefined,
  }

  const [anchorEl, setAnchorEl] = useState(null)
  const open = Boolean(anchorEl)
  const handleClick = (event) => setAnchorEl(event.currentTarget)
  const handleClose = () => setAnchorEl(null)
  const moveColumn = async (order) => {
    const trigger = anchorEl
    const result = await dispatch(persistBoardOrder(column.boardId, order))
    if (trigger?.isConnected && document.activeElement === document.body) trigger.focus()
    if (result?.meta.requestStatus === 'fulfilled') toast.success('Column moved.')
  }

  const menuId = `column-${column._id}-menu`
  // Phải bọc div ở đây vì vấn đề chiều cao của column khi kéo thả sẽ có bug kiểu kiểu flickering
  return (
    <div ref={setNodeRef} style={dndKitColumnStyles} inert={overlay || undefined}>
      <Box
        {...pointerListeners}
        sx={{
          minWidth: '300px',
          maxWidth: '300px',
          bgcolor: (theme) => (theme.palette.mode === 'dark' ? '#333643' : '#ebecf0'),
          ml: 2,
          borderRadius: '6px',
          height: 'fit-content',
          maxHeight: (theme) =>
            `calc(
    ${theme.trello.boardContentHeight} - 
    ${theme.spacing(5)}
    )`,
        }}
      >
        {/* Box Column Header */}
        <Box
          sx={{
            height: (theme) => theme.trello.columnHeaderHeight,
            p: 2,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}
        >
          <ToggleFocusInput
            value={column?.title}
            onChangedValue={onUpdateColumnTitle}
            data-no-dnd="true"
            slotProps={{ htmlInput: { 'aria-label': 'Column title' } }}
          />

          <Box>
            <Tooltip title="More options">
              <IconButton
                size="small"
                data-no-dnd
                aria-label={`More options for ${column.title}`}
                sx={{ color: 'text.primary' }}
                id={`${menuId}-trigger`}
                aria-controls={open ? menuId : undefined}
                aria-haspopup="true"
                aria-expanded={open ? 'true' : undefined}
                onClick={handleClick}
              >
                <ExpandMore />
              </IconButton>
            </Tooltip>
            <Menu
              id={menuId}
              anchorEl={anchorEl}
              open={open}
              onClose={handleClose}
              onClick={handleClose}
              slotProps={{ list: { 'aria-labelledby': `${menuId}-trigger` } }}
            >
              <MenuItem
                onClick={toggleOpenNewCardForm}
                sx={{
                  '&:hover': {
                    color: 'success.light',
                    '& .add-card-icon': { color: 'success.light' },
                  },
                }}
              >
                <ListItemIcon>
                  <AddCardIcon className="add-card-icon" fontSize="small" />
                </ListItemIcon>
                <ListItemText>Add New Card</ListItemText>
              </MenuItem>

              <MenuItem disabled={!moveLeft || savingOrder} onClick={() => moveColumn(moveLeft)}>
                <ListItemIcon>
                  <ArrowBackIcon fontSize="small" />
                </ListItemIcon>
                <ListItemText>Move column left</ListItemText>
              </MenuItem>

              <MenuItem disabled={!moveRight || savingOrder} onClick={() => moveColumn(moveRight)}>
                <ListItemIcon>
                  <ArrowForwardIcon fontSize="small" />
                </ListItemIcon>
                <ListItemText>Move column right</ListItemText>
              </MenuItem>

              <Divider />

              <MenuItem
                onClick={handleDeleteColumn}
                sx={{
                  '&:hover': {
                    color: 'warning.dark',
                    '& .delete-forever-icon': { color: 'warning.dark' },
                  },
                }}
              >
                <ListItemIcon>
                  <DeleteForeverIcon className="delete-forever-icon" fontSize="small" />
                </ListItemIcon>
                <ListItemText>Delete this column</ListItemText>
              </MenuItem>
            </Menu>
          </Box>
        </Box>

        {/*List Card*/}
        <ListCards cards={column.cards} overlay={overlay} />

        {/* Box Column Footer */}
        <Box
          sx={{
            height: (theme) => theme.trello.columnFooterHeight,
            p: 2,
          }}
        >
          {!openNewCardForm ? (
            <Box
              sx={{
                height: '100%',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
              }}
            >
              <Button data-no-dnd startIcon={<AddCardIcon />} onClick={toggleOpenNewCardForm}>
                Add New Card
              </Button>
              <Tooltip title="Drag To Move">
                <IconButton
                  size="small"
                  {...attributes}
                  aria-label={`Move column ${column.title}`}
                  ref={setActivatorNodeRef}
                  onKeyDown={onKeyDown}
                >
                  <DragHandleIcon />
                </IconButton>
              </Tooltip>
            </Box>
          ) : (
            <Box
              sx={{
                height: '100%',
                display: 'flex',
                alignItems: 'center',
                gap: 1,
              }}
            >
              <TextField
                data-no-dnd
                label="Enter card title..."
                type="text"
                size="small"
                variant="outlined"
                autoFocus
                data-no-dnd="true"
                value={newCardTitle}
                onChange={(e) => setNewCardTitle(e.target.value)}
                sx={{
                  '& label': { color: 'text.primary' },
                  '& input': {
                    color: (theme) => theme.palette.primary.main,
                    bgcolor: (theme) => (theme.palette.mode === 'dark' ? '#333643' : 'white'),
                  },
                  '& label.Mui-focused': {
                    color: (theme) => theme.palette.primary.main,
                  },
                  '& .MuiOutlinedInput-root': {
                    '& fieldset': {
                      borderColor: (theme) => theme.palette.primary.main,
                    },
                    '&:hover fieldset': {
                      borderColor: (theme) => theme.palette.primary.main,
                    },
                    '&.Mui-focused fieldset': {
                      borderColor: (theme) => theme.palette.primary.main,
                    },
                    '& .MuiOutlinedInput-input': {
                      borderRadius: 1,
                    },
                  },
                }}
              />
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <Button
                  loading={creatingCard}
                  data-no-dnd
                  onClick={addNewCard}
                  variant="contained"
                  color="success"
                  size="small"
                  sx={{
                    boxShadow: 'none',
                    border: '0.5px solid',
                    borderColor: (theme) => theme.palette.success.main,
                  }}
                >
                  Add
                </Button>
                <IconButton
                  size="small"
                  data-no-dnd
                  aria-label="Cancel adding card"
                  onClick={toggleOpenNewCardForm}
                >
                  <CloseIcon fontSize="small" />
                </IconButton>
              </Box>
            </Box>
          )}
        </Box>
      </Box>
    </div>
  )
}

export default Column
