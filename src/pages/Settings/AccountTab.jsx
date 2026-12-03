import Box from '@mui/material/Box'
import Typography from '@mui/material/Typography'
import Avatar from '@mui/material/Avatar'
import Tooltip from '@mui/material/Tooltip'
import TextField from '@mui/material/TextField'
import InputAdornment from '@mui/material/InputAdornment'
import Button from '@mui/material/Button'
import CloudUploadIcon from '@mui/icons-material/CloudUpload'
import MailIcon from '@mui/icons-material/Mail'
import AccountBoxIcon from '@mui/icons-material/AccountBox'
import AssignmentIndIcon from '@mui/icons-material/AssignmentInd'

import {
  FIELD_REQUIRED_MESSAGE,
  IMAGE_FILE_ACCEPT,
  IMAGE_UPLOAD_HINT,
  singleFileValidator,
} from '~/utils/validators'
import FieldErrorAlert from '~/components/Form/FieldErrorAlert'
import { useSelector, useDispatch } from 'react-redux'
import { selectCurrentUser, updateUserAPI } from '~/redux/user/userSlice'
import { useForm } from 'react-hook-form'
import { toast } from 'react-toastify'
import VisuallyHiddenInput from '~/components/Form/VisuallyHiddenInput'

function AccountTab() {
  const dispatch = useDispatch()
  const currentUser = useSelector(selectCurrentUser)

  // Những thông tin của user để init vào form (key tương ứng với register phía dưới Field)
  const initialGeneralForm = {
    displayName: currentUser?.displayName,
  }
  // Sử dụng defaultValues để set giá trị mặc định cho các field cần thiết
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({
    defaultValues: initialGeneralForm,
  })

  const submitChangeGeneralInformation = (data) => {
    const { displayName } = data
    // Nếu không có sự thay đổi gì về displayname thì không làm gì cả
    if (displayName === currentUser?.displayName) return
    // Gọi API...
    return toast
      .promise(dispatch(updateUserAPI({ displayName })), {
        pending: 'Updating...',
      })
      .then((res) => {
        if (!res.error) {
          toast.success('Update general information successfully!')
        }
      })
  }

  const uploadAvatar = (event) => {
    const input = event.currentTarget
    const file = input.files[0]
    input.value = ''
    if (!file) return
    const error = singleFileValidator(file)
    if (error) {
      toast.error(error)
      return
    }

    const data = new FormData()
    data.append('avatar', file)
    toast.promise(dispatch(updateUserAPI(data)), { pending: 'Updating...' }).then((result) => {
      if (updateUserAPI.fulfilled.match(result)) {
        toast.success('Avatar updated.')
      }
    })
  }

  return (
    <Box
      sx={{
        width: '100%',
        height: '100%',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      <Box
        sx={{
          width: '100%',
          maxWidth: 400,
          minWidth: 0,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          gap: 3,
        }}
      >
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, maxWidth: '100%' }}>
          <Box>
            <Avatar
              sx={{ width: 84, height: 84, mb: 1 }}
              alt={currentUser?.displayName}
              src={currentUser?.avatar}
            />
            <Tooltip title={`Upload an avatar. ${IMAGE_UPLOAD_HINT}.`}>
              <Button
                component="label"
                sx={{ '&:focus-within': { outline: '2px solid', outlineOffset: 2 } }}
                variant="contained"
                size="small"
                startIcon={<CloudUploadIcon />}
              >
                Upload
                <VisuallyHiddenInput
                  type="file"
                  accept={IMAGE_FILE_ACCEPT}
                  onChange={uploadAvatar}
                />
              </Button>
            </Tooltip>
          </Box>
          <Box sx={{ minWidth: 0, overflowWrap: 'anywhere' }}>
            <Typography variant="h6">{currentUser?.displayName}</Typography>
            <Typography sx={{ color: 'grey' }}>@{currentUser?.username}</Typography>
          </Box>
        </Box>

        <form style={{ width: '100%' }} onSubmit={handleSubmit(submitChangeGeneralInformation)}>
          <Box
            sx={{
              display: 'flex',
              flexDirection: 'column',
              gap: 2,
            }}
          >
            <Box>
              <TextField
                disabled
                defaultValue={currentUser?.email}
                fullWidth
                label="Your Email"
                type="text"
                variant="filled"
                slotProps={{
                  input: {
                    startAdornment: (
                      <InputAdornment position="start">
                        <MailIcon fontSize="small" />
                      </InputAdornment>
                    ),
                  },
                }}
              />
            </Box>

            <Box>
              <TextField
                disabled
                defaultValue={currentUser?.username}
                fullWidth
                label="Your Username"
                type="text"
                variant="filled"
                slotProps={{
                  input: {
                    startAdornment: (
                      <InputAdornment position="start">
                        <AccountBoxIcon fontSize="small" />
                      </InputAdornment>
                    ),
                  },
                }}
              />
            </Box>

            <Box>
              <TextField
                fullWidth
                label="Your Display Name"
                type="text"
                variant="outlined"
                slotProps={{
                  input: {
                    startAdornment: (
                      <InputAdornment position="start">
                        <AssignmentIndIcon fontSize="small" />
                      </InputAdornment>
                    ),
                  },
                }}
                {...register('displayName', {
                  required: FIELD_REQUIRED_MESSAGE,
                })}
                error={!!errors['displayName']}
              />
              <FieldErrorAlert errors={errors} fieldName={'displayName'} />
            </Box>

            <Box>
              <Button
                disabled={isSubmitting}
                type="submit"
                variant="contained"
                color="primary"
                fullWidth
              >
                Update
              </Button>
            </Box>
          </Box>
        </form>
      </Box>
    </Box>
  )
}

export default AccountTab
