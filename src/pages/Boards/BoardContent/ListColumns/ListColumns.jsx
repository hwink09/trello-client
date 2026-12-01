import { useState } from 'react'
import { toast } from 'react-toastify'

import Box from '@mui/material/Box'
import Column from './Column/Column'
import Button from '@mui/material/Button'
import NoteAddIcon from '@mui/icons-material/NoteAdd'
import CloseIcon from '@mui/icons-material/Close'
import TextField from '@mui/material/TextField'

import { SortableContext, horizontalListSortingStrategy } from '@dnd-kit/sortable'

import { createNewColumnAPI } from '~/apis'
import { addColumnToBoard } from '~/redux/activeBoard/activeBoardSlice'

import { useDispatch } from 'react-redux'

function ListColumns({ boardId, columns }) {
  const dispatch = useDispatch()

  const [openNewColumnForm, setOpenNewColumnForm] = useState(false)
  const [newColumnTitle, setNewColumnTitle] = useState('')

  const toggleOpenNewColumnForm = () => setOpenNewColumnForm((open) => !open)

  const addNewColumn = async () => {
    if (!newColumnTitle) {
      toast.error('Please Enter Column Title!')
      return
    }

    try {
      const column = await createNewColumnAPI({ title: newColumnTitle, boardId })
      dispatch(addColumnToBoard(column))
      setOpenNewColumnForm(false)
      setNewColumnTitle('')
    } catch {
      // Axios displays the request error. Keep the form open for retry.
    }
  }

  /**
   * Thằng SortableContext yêu cầu items là một mảng dạng ['id-1', 'id-2',...]
   * chứ không phải [{id: 'id-1'}, {id: 'id-2'},...]
   * Nếu không đúng thì vẫn kéo thả được nhưng không có animation
   */
  return (
    <SortableContext items={columns.map((c) => c._id)} strategy={horizontalListSortingStrategy}>
      <Box
        sx={{
          width: '100%',
          height: '100%',
          display: 'flex',
          overflowX: 'auto',
          overflowY: 'hidden',
          '&::-webkit-scrollbar-track': { m: 2 },
        }}
      >
        {columns.map((column) => (
          <Column key={column._id} column={column} />
        ))}
        {/* Box add new column CTA */}
        {!openNewColumnForm ? (
          <Box
            onClick={toggleOpenNewColumnForm}
            sx={{
              minWidth: '250px',
              maxWidth: '250px',
              mx: 2,
              borderRadius: '6px',
              height: 'fit-content',
              bgcolor: '#ffffff3d',
            }}
          >
            <Button
              startIcon={<NoteAddIcon />}
              sx={{
                color: 'white',
                width: '100%',
                justifyContent: 'flex-start',
                pl: 2.5,
                py: 1,
              }}
            >
              Add new column
            </Button>
          </Box>
        ) : (
          <Box
            sx={{
              mx: 2,
              p: 1,
              borderRadius: '6px',
              height: 'fit-content',
              bgcolor: '#ffffff3d',
              display: 'flex',
              flexDirection: 'column',
              gap: 1,
            }}
          >
            <TextField
              label="Enter column title..."
              type="text"
              size="small"
              variant="outlined"
              autoFocus
              value={newColumnTitle}
              onChange={(e) => setNewColumnTitle(e.target.value)}
              sx={{
                '& label': { color: 'white' },
                '& input': { color: 'white' },
                '& label.Mui-focused': { color: 'white' },
                '& .MuiOutlinedInput-root': {
                  '& fieldset': { borderColor: 'white' },
                  '&:hover fieldset': { borderColor: 'white' },
                  '&.Mui-focused fieldset': { borderColor: 'white' },
                },
              }}
            />
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <Button
                className="interceptor-loading"
                onClick={addNewColumn}
                variant="contained"
                color="success"
                size="small"
                sx={{
                  boxShadow: 'none',
                  border: '0.5px solid',
                  borderColor: (theme) => theme.palette.success.main,
                }}
              >
                Add Column
              </Button>
              <CloseIcon
                fontSize="small"
                sx={{
                  color: 'white',
                  cursor: 'pointer',
                  '&:hover': { color: (theme) => theme.palette.warning.light },
                }}
                onClick={toggleOpenNewColumnForm}
              />
            </Box>
          </Box>
        )}
      </Box>
    </SortableContext>
  )
}

export default ListColumns

// Ghi chú từ trước Phase 04 về phiên bản cũ.
// Tạo dữ liệu Column để gọi API

// Gọi API tạo mới Column và làm lại dữ liệu State Board

// Khi tạo Column mới thì nó cũng chưa có card nên cũng cần xử lí vấn đề kéo thả vào một column rỗng

// Cập nhật state board
//Lỗi object is not extensible bời dù đã copy/clone ra giá trị NewBoard nhưng bản chất của spread operator là Shallow Copy/Clone, nên dính phải rules Immutability trong Redux Toolkit không được dùng hàm PUSH (sửa giá trị mảng trực tiếp), cách đơn giản nhanh gọn nhất ở trường hợp này là dung tới Deep Copty/Clone toàn bộ cái Board cho dễ hiểu và clone ngắn gọn
// https://redux-toolkit.js.org/usage/immer-reducers
// https://www.javascripttutorial.net/object/3-ways-to-copy-objects-in-javascript/

// const newBoard = { ...board }

// Đóng lại trạng thái thêm Column và clear input
