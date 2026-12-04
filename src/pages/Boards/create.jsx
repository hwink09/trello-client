import { useState } from 'react'
import Box from '@mui/material/Box'
import Dialog from '@mui/material/Dialog'
import DialogTitle from '@mui/material/DialogTitle'
import DialogContent from '@mui/material/DialogContent'
import DialogActions from '@mui/material/DialogActions'
import ButtonBase from '@mui/material/ButtonBase'
import IconButton from '@mui/material/IconButton'
import LibraryAddIcon from '@mui/icons-material/LibraryAdd'
import CancelIcon from '@mui/icons-material/Cancel'
import { useForm, Controller } from 'react-hook-form'
import TextField from '@mui/material/TextField'
import InputAdornment from '@mui/material/InputAdornment'
import { FIELD_REQUIRED_MESSAGE } from '~/utils/validators'
import FieldErrorAlert from '~/components/Form/FieldErrorAlert'
import AbcIcon from '@mui/icons-material/Abc'
import DescriptionOutlinedIcon from '@mui/icons-material/DescriptionOutlined'
import Button from '@mui/material/Button'
import Radio from '@mui/material/Radio'
import RadioGroup from '@mui/material/RadioGroup'
import FormControlLabel from '@mui/material/FormControlLabel'
import { styled } from '@mui/material/styles'

import { createNewBoardAPI } from '~/apis'

const SidebarItem = styled(ButtonBase)(({ theme }) => ({
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'flex-start',
  textAlign: 'left',
  '&.Mui-focusVisible': { outline: '2px solid', outlineOffset: 2 },
  gap: '8px',
  cursor: 'pointer',
  backgroundColor: theme.palette.mode === 'dark' ? '#1A2027' : '#fff',
  padding: '12px 16px',
  borderRadius: '8px',
  '&:hover': {
    backgroundColor: theme.palette.mode === 'dark' ? '#33485D' : theme.palette.grey[300],
  },
  '&.active': {
    color: theme.palette.mode === 'dark' ? '#90caf9' : '#0c66e4',
    backgroundColor: theme.palette.mode === 'dark' ? '#1A2027' : '#e9f2ff',
  },
}))

// BOARD_TYPES tương tự bên model phía Back-end (nếu cần dùng nhiều nơi thì hãy đưa ra file constants, không thì cứ để ở đây)
const BOARD_TYPES = {
  PUBLIC: 'public',
  PRIVATE: 'private',
}

/**
 * Bản chất của cái component SidebarCreateBoardModal này chúng ta sẽ trả về một cái SidebarItem để hiển thị ở màn Board List cho phù hợp giao diện bên đó, đồng thời nó cũng chứa thêm một cái Modal để xử lý riêng form create board nhé.
 */
function SidebarCreateBoardModal({ afterBoardCreate, prominent = false }) {
  const {
    control,
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm()

  const [isOpen, setIsOpen] = useState(false)
  const handleOpenModal = () => setIsOpen(true)
  const handleCloseModal = () => {
    setIsOpen(false)
    // Reset lại toàn bộ form khi đóng Modal
    reset()
  }

  const submitCreateNewBoard = (data) => {
    return createNewBoardAPI(data)
      .then(() => {
        handleCloseModal()
        afterBoardCreate()
      })
      .catch(() => {})
  }

  // <>...</> nhắc lại cho bạn anof chưa biết hoặc quên nhé: nó là React Fragment, dùng để bọc các phần tử lại mà không cần chỉ định DOM Node cụ thể nào cả.
  return (
    <>
      {prominent ? (
        <Button variant="contained" startIcon={<LibraryAddIcon />} onClick={handleOpenModal}>
          Create board
        </Button>
      ) : (
        <SidebarItem onClick={handleOpenModal}>
          <LibraryAddIcon fontSize="small" />
          Create a new board
        </SidebarItem>
      )}

      <Dialog
        fullWidth
        maxWidth="sm"
        open={isOpen}
        onClose={(_event, reason) => {
          if (reason === 'escapeKeyDown') handleCloseModal()
        }}
        aria-labelledby="create-board-title"
        slotProps={{
          paper: {
            sx: {
              m: { xs: 2, sm: 4 },
              width: { xs: 'calc(100% - 32px)', sm: 'calc(100% - 64px)' },
              maxHeight: { xs: 'calc(100% - 32px)', sm: 'calc(100% - 64px)' },
              borderRadius: 2,
              bgcolor: (theme) => (theme.palette.mode === 'dark' ? '#1A2027' : 'white'),
            },
          },
        }}
      >
        <Box sx={{ display: 'flex', alignItems: 'center', pr: { xs: 2, sm: 3 } }}>
          <DialogTitle
            id="create-board-title"
            sx={{ display: 'flex', alignItems: 'center', gap: 1, flex: 1, px: { xs: 2, sm: 3 } }}
          >
            <LibraryAddIcon />
            Create a new board
          </DialogTitle>
          <IconButton aria-label="Close create board" color="error" onClick={handleCloseModal}>
            <CancelIcon />
          </IconButton>
        </Box>
        <DialogContent sx={{ pt: 1, px: { xs: 2, sm: 3 } }}>
          <form id="create-board-form" onSubmit={handleSubmit(submitCreateNewBoard)}>
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
              <Box>
                <TextField
                  fullWidth
                  label="Title"
                  type="text"
                  variant="outlined"
                  slotProps={{
                    input: {
                      startAdornment: (
                        <InputAdornment position="start">
                          <AbcIcon fontSize="small" />
                        </InputAdornment>
                      ),
                    },
                  }}
                  {...register('title', {
                    required: FIELD_REQUIRED_MESSAGE,
                    minLength: {
                      value: 3,
                      message: 'Min Length is 3 characters',
                    },
                    maxLength: {
                      value: 50,
                      message: 'Max Length is 50 characters',
                    },
                  })}
                  error={!!errors['title']}
                />
                <FieldErrorAlert errors={errors} fieldName={'title'} />
              </Box>

              <Box>
                <TextField
                  fullWidth
                  label="Description"
                  type="text"
                  variant="outlined"
                  multiline
                  slotProps={{
                    input: {
                      startAdornment: (
                        <InputAdornment position="start">
                          <DescriptionOutlinedIcon fontSize="small" />
                        </InputAdornment>
                      ),
                    },
                  }}
                  {...register('description', {
                    required: FIELD_REQUIRED_MESSAGE,
                    minLength: {
                      value: 3,
                      message: 'Min Length is 3 characters',
                    },
                    maxLength: {
                      value: 255,
                      message: 'Max Length is 255 characters',
                    },
                  })}
                  error={!!errors['description']}
                />
                <FieldErrorAlert errors={errors} fieldName={'description'} />
              </Box>

              {/*
               * Controller connects MUI RadioGroup's selected value to React Hook Form.
               * https://mui.com/material-ui/react-radio-button/
               */}
              {/*
               * Lưu ý đối với RadioGroup của MUI thì không thể dùng register tương tự TextField được mà phải sử dụng <Controller /> và props "control" của react-hook-form như cách làm dưới đây
               * https://stackoverflow.com/a/73336101
               * https://mui.com/material-ui/react-radio-button/
               */}
              <Controller
                name="type"
                defaultValue={BOARD_TYPES.PUBLIC}
                control={control}
                render={({ field }) => (
                  <RadioGroup
                    {...field}
                    row
                    onChange={(event, value) => field.onChange(value)}
                    value={field.value}
                  >
                    <FormControlLabel
                      value={BOARD_TYPES.PUBLIC}
                      control={<Radio size="small" />}
                      label="Public"
                      labelPlacement="start"
                    />
                    <FormControlLabel
                      value={BOARD_TYPES.PRIVATE}
                      control={<Radio size="small" />}
                      label="Private"
                      labelPlacement="start"
                    />
                  </RadioGroup>
                )}
              />
              <Typography variant="body2" color="text.secondary">
                Board access is restricted to owners and members for both board types.
              </Typography>
            </Box>
          </form>
        </DialogContent>
        <DialogActions sx={{ px: { xs: 2, sm: 3 }, pb: 2 }}>
          <Button
            form="create-board-form"
            disabled={isSubmitting}
            type="submit"
            variant="contained"
          >
            Create
          </Button>
        </DialogActions>
      </Dialog>
    </>
  )
}

export default SidebarCreateBoardModal
import Typography from '@mui/material/Typography'
