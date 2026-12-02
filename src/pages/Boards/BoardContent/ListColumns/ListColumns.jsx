import { useState } from 'react'
import { toast } from 'react-toastify'

import Box from '@mui/material/Box'
import IconButton from '@mui/material/IconButton'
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

  const [creatingColumn, setCreatingColumn] = useState(false)
  const addNewColumn = async () => {
    if (creatingColumn) return
    if (!newColumnTitle.trim()) {
      toast.error('Please Enter Column Title!')
      return
    }

    setCreatingColumn(true)
    try {
      const column = await createNewColumnAPI({ title: newColumnTitle.trim(), boardId })
      dispatch(addColumnToBoard(column))
      setOpenNewColumnForm(false)
      setNewColumnTitle('')
    } catch {
      // Axios displays the request error. Keep the form open for retry.
    } finally {
      setCreatingColumn(false)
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
              onClick={toggleOpenNewColumnForm}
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
                loading={creatingColumn}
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
              <IconButton
                size="small"
                aria-label="Cancel adding column"
                sx={{ color: 'white' }}
                onClick={toggleOpenNewColumnForm}
              >
                <CloseIcon fontSize="small" />
              </IconButton>
            </Box>
          </Box>
        )}
      </Box>
    </SortableContext>
  )
}

export default ListColumns
