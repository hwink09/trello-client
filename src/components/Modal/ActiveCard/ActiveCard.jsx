import { useRef } from 'react'
import { useConfirm } from 'material-ui-confirm'
import Box from '@mui/material/Box'
import Dialog from '@mui/material/Dialog'
import DialogContent from '@mui/material/DialogContent'
import IconButton from '@mui/material/IconButton'
import useMediaQuery from '@mui/material/useMediaQuery'
import Typography from '@mui/material/Typography'
import CreditCardIcon from '@mui/icons-material/CreditCard'
import CancelIcon from '@mui/icons-material/Cancel'
import Grid from '@mui/material/Grid'
import Stack from '@mui/material/Stack'
import Divider from '@mui/material/Divider'
import PersonOutlineOutlinedIcon from '@mui/icons-material/PersonOutlineOutlined'
import LocalOfferOutlinedIcon from '@mui/icons-material/LocalOfferOutlined'
import TaskAltOutlinedIcon from '@mui/icons-material/TaskAltOutlined'
import WatchLaterOutlinedIcon from '@mui/icons-material/WatchLaterOutlined'
import AttachFileOutlinedIcon from '@mui/icons-material/AttachFileOutlined'
import ImageOutlinedIcon from '@mui/icons-material/ImageOutlined'
import AutoFixHighOutlinedIcon from '@mui/icons-material/AutoFixHighOutlined'
import AspectRatioOutlinedIcon from '@mui/icons-material/AspectRatioOutlined'
import AddToDriveOutlinedIcon from '@mui/icons-material/AddToDriveOutlined'
import AddOutlinedIcon from '@mui/icons-material/AddOutlined'
import ArrowForwardOutlinedIcon from '@mui/icons-material/ArrowForwardOutlined'
import ContentCopyOutlinedIcon from '@mui/icons-material/ContentCopyOutlined'
import AutoAwesomeOutlinedIcon from '@mui/icons-material/AutoAwesomeOutlined'
import DeleteForeverIcon from '@mui/icons-material/DeleteForever'
import ShareOutlinedIcon from '@mui/icons-material/ShareOutlined'
import SubjectRoundedIcon from '@mui/icons-material/SubjectRounded'
import DvrOutlinedIcon from '@mui/icons-material/DvrOutlined'

import ToggleFocusInput from '~/components/Form/ToggleFocusInput'
import VisuallyHiddenInput from '~/components/Form/VisuallyHiddenInput'
import { singleFileValidator } from '~/utils/validators'
import { toast } from 'react-toastify'
import CardUserGroup from './CardUserGroup'
import CardDescriptionMdEditor from './CardDescriptionMdEditor'
import CardActivitySection from './CardActivitySection'

import { useDispatch, useSelector } from 'react-redux'
import {
  clearAndHideCurrentActiveCard,
  selectCurrentActiveCard,
  updateCurrentActiveCard,
} from '~/redux/activeCard/activeCardSlice'
import { removeCardFromBoard, updateCardInBoard } from '~/redux/activeBoard/activeBoardSlice'
import { deleteCardAPI, updateCardDetailsAPI } from '~/apis'

import { styled } from '@mui/material/styles'
import { selectCurrentUser } from '~/redux/user/userSlice'
import { CARD_MEMBERS_ACTION } from '~/utils/constants'
const SidebarItem = styled(Box)(({ theme }) => ({
  display: 'flex',
  alignItems: 'center',
  gap: '6px',
  border: 0,
  textAlign: 'left',
  '&:focus-visible, &:focus-within': { outline: '2px solid', outlineOffset: 2 },
  '&:is(button, label)': { cursor: 'pointer' },
  '&[aria-disabled=true]': { opacity: 0.6 },
  fontSize: '14px',
  fontWeight: '600',
  color: theme.palette.mode === 'dark' ? '#90caf9' : '#172b4d',
  backgroundColor: theme.palette.mode === 'dark' ? '#2f3542' : '#091e420f',
  padding: '10px',
  borderRadius: '4px',
  '&:hover': {
    backgroundColor: theme.palette.mode === 'dark' ? '#33485D' : theme.palette.grey[300],
    '&.active': {
      color: theme.palette.mode === 'dark' ? '#000000de' : '#0c66e4',
      backgroundColor: theme.palette.mode === 'dark' ? '#90caf9' : '#e9f2ff',
    },
  },
}))

function ActiveCard() {
  const dispatch = useDispatch()
  const activeCard = useSelector(selectCurrentActiveCard)
  const currentUser = useSelector(selectCurrentUser)
  const confirm = useConfirm()
  const deletingRef = useRef(false)
  const fullScreen = useMediaQuery((theme) => theme.breakpoints.down('sm'))

  if (!activeCard || !currentUser) return null

  const handleCloseModal = () => {
    dispatch(clearAndHideCurrentActiveCard())
  }

  // Function dùng chung cho các trường hợp update card title, description, cover, comment, ...
  const callAPIUpdateCard = async (updateData) => {
    const updatedCard = await updateCardDetailsAPI(activeCard._id, updateData)

    // Keep the open modal and its card on the board in sync with the server response.
    // B1: Cập nhật lại cái card đang active trong modal hiện tại
    dispatch(updateCurrentActiveCard(updatedCard))
    // B2: Cập nhật lại cái bảng ghi card trong cái activeBoard (nested data)
    dispatch(updateCardInBoard(updatedCard))

    return updatedCard
  }

  const onUpdateCardTitle = (title) => callAPIUpdateCard({ title })

  const onUpdateCardDescription = (description) => callAPIUpdateCard({ description })

  const onAddCardComment = (commentToAdd) => callAPIUpdateCard({ commentToAdd })

  const onUpdateCardMembers = (incomingMemberInfo) =>
    callAPIUpdateCard({ incomingMemberInfo }).catch(() => {})

  const onDeleteCard = async () => {
    if (deletingRef.current) return
    deletingRef.current = true
    try {
      const { confirmed } = await confirm({
        title: 'Delete card?',
        description: 'This permanently deletes the card.',
      })
      if (!confirmed) return
      const { deleteResult } = await deleteCardAPI(activeCard._id)
      dispatch(removeCardFromBoard({ columnId: activeCard.columnId, cardId: activeCard._id }))
      handleCloseModal()
      toast.success(deleteResult)
    } catch {
      // Axios already displays the error. Keep the card open so the user can retry.
    } finally {
      deletingRef.current = false
    }
  }

  const onUploadCardCover = (event) => {
    const input = event.currentTarget
    const file = input.files[0]
    if (!file) return
    const error = singleFileValidator(file)
    if (error) {
      toast.error(error)
      return
    }
    const reqData = new FormData()
    reqData.append('cardCover', file)

    toast
      .promise(
        callAPIUpdateCard(reqData).finally(() => {
          input.value = ''
        }),
        { pending: 'Updating...' },
      )
      .catch(() => {})
  }

  return (
    <Dialog
      open
      fullScreen={fullScreen}
      fullWidth
      maxWidth={false}
      onClose={handleCloseModal}
      aria-label={activeCard.title}
      slotProps={{
        paper: {
          sx: {
            maxWidth: 900,
            borderRadius: { xs: 0, sm: 2 },
            bgcolor: (theme) => (theme.palette.mode === 'dark' ? '#1A2027' : '#fff'),
          },
        },
      }}
    >
      <Box sx={{ display: 'flex', justifyContent: 'flex-end', px: 1, pt: 0.5 }}>
        <IconButton aria-label="Close card details" color="error" onClick={handleCloseModal}>
          <CancelIcon />
        </IconButton>
      </Box>
      <DialogContent sx={{ px: { xs: 2, sm: 2.5 }, pt: 0.5, overflowWrap: 'anywhere' }}>
        {activeCard.cover && (
          <Box sx={{ mb: 2 }}>
            <Box
              component="img"
              sx={{
                display: 'block',
                width: '100%',
                height: { xs: 160, sm: 320 },
                borderRadius: '6px',
                objectFit: 'cover',
              }}
              src={activeCard.cover}
              alt="card-cover"
            />
          </Box>
        )}

        <Box sx={{ mb: 1, display: 'flex', alignItems: 'center', gap: 1 }}>
          <CreditCardIcon />

          {/* Feature 01: Xử lý tiêu đề của Card */}
          <ToggleFocusInput
            inputFontSize="22px"
            slotProps={{ htmlInput: { 'aria-label': 'Card title' } }}
            value={activeCard.title}
            onChangedValue={onUpdateCardTitle}
          />
        </Box>

        <Grid container spacing={2} sx={{ mb: 3 }}>
          {/* Left side */}
          <Grid size={{ xs: 12, md: 9 }} sx={{ minWidth: 0 }}>
            <Box sx={{ mb: 3 }}>
              <Typography sx={{ fontWeight: '600', color: 'primary.main', mb: 1 }}>
                Members
              </Typography>

              {/* Feature 02: Xử lý các thành viên của Card */}
              <CardUserGroup
                cardMemberIds={activeCard.memberIds ?? []}
                onUpdateCardMembers={onUpdateCardMembers}
              />
            </Box>

            <Box sx={{ mb: 3 }}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                <SubjectRoundedIcon />
                <Typography
                  component="span"
                  variant="inherit"
                  sx={{ fontWeight: '600', fontSize: '20px' }}
                >
                  Description
                </Typography>
              </Box>

              {/* Feature 03: Xử lý mô tả của Card */}
              <CardDescriptionMdEditor
                cardDescriptionProp={activeCard.description}
                handleUpdateCardDescription={onUpdateCardDescription}
              />
            </Box>

            <Box sx={{ mb: 3 }}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                <DvrOutlinedIcon />
                <Typography
                  component="span"
                  variant="inherit"
                  sx={{ fontWeight: '600', fontSize: '20px' }}
                >
                  Activity
                </Typography>
              </Box>

              {/* Feature 04: Xử lý các hành động, ví dụ comment vào Card */}
              <CardActivitySection
                cardComments={activeCard.comments ?? []}
                onAddCardComment={onAddCardComment}
              />
            </Box>
          </Grid>

          {/* Right side */}
          <Grid size={{ xs: 12, md: 3 }}>
            <Typography sx={{ fontWeight: '600', color: 'primary.main', mb: 1 }}>
              Add To Card
            </Typography>
            <Stack direction="column" spacing={1}>
              {!activeCard.memberIds?.includes(currentUser._id) && (
                <SidebarItem
                  component="button"
                  type="button"
                  onClick={() =>
                    onUpdateCardMembers({
                      userId: currentUser._id,
                      action: CARD_MEMBERS_ACTION.ADD,
                    })
                  }
                  className="active"
                >
                  <PersonOutlineOutlinedIcon fontSize="small" />
                  Join
                </SidebarItem>
              )}

              {/* Feature 06: Xử lý hành động cập nhật ảnh Cover của Card */}
              <SidebarItem className="active" component="label">
                <ImageOutlinedIcon fontSize="small" />
                Cover
                <VisuallyHiddenInput type="file" onChange={onUploadCardCover} />
              </SidebarItem>

              <SidebarItem aria-disabled="true">
                <AttachFileOutlinedIcon fontSize="small" />
                Attachment
              </SidebarItem>
              <SidebarItem aria-disabled="true">
                <LocalOfferOutlinedIcon fontSize="small" />
                Labels
              </SidebarItem>
              <SidebarItem aria-disabled="true">
                <TaskAltOutlinedIcon fontSize="small" />
                Checklist
              </SidebarItem>
              <SidebarItem aria-disabled="true">
                <WatchLaterOutlinedIcon fontSize="small" />
                Dates
              </SidebarItem>
              <SidebarItem aria-disabled="true">
                <AutoFixHighOutlinedIcon fontSize="small" />
                Custom Fields
              </SidebarItem>
            </Stack>

            <Divider sx={{ my: 2 }} />

            <Typography sx={{ fontWeight: '600', color: 'primary.main', mb: 1 }}>
              Power-Ups
            </Typography>
            <Stack direction="column" spacing={1}>
              <SidebarItem aria-disabled="true">
                <AspectRatioOutlinedIcon fontSize="small" />
                Card Size
              </SidebarItem>
              <SidebarItem aria-disabled="true">
                <AddToDriveOutlinedIcon fontSize="small" />
                Google Drive
              </SidebarItem>
              <SidebarItem aria-disabled="true">
                <AddOutlinedIcon fontSize="small" />
                Add Power-Ups
              </SidebarItem>
            </Stack>

            <Divider sx={{ my: 2 }} />

            <Typography sx={{ fontWeight: '600', color: 'primary.main', mb: 1 }}>
              Actions
            </Typography>
            <Stack direction="column" spacing={1}>
              <SidebarItem aria-disabled="true">
                <ArrowForwardOutlinedIcon fontSize="small" />
                Move
              </SidebarItem>
              <SidebarItem aria-disabled="true">
                <ContentCopyOutlinedIcon fontSize="small" />
                Copy
              </SidebarItem>
              <SidebarItem aria-disabled="true">
                <AutoAwesomeOutlinedIcon fontSize="small" />
                Make Template
              </SidebarItem>
              <SidebarItem component="button" type="button" onClick={onDeleteCard}>
                <DeleteForeverIcon fontSize="small" />
                Delete
              </SidebarItem>
              <SidebarItem aria-disabled="true">
                <ShareOutlinedIcon fontSize="small" />
                Share
              </SidebarItem>
            </Stack>
          </Grid>
        </Grid>
      </DialogContent>
    </Dialog>
  )
}

export default ActiveCard
