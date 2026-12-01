import { useEffect, useState } from 'react'
import moment from 'moment'
import Badge from '@mui/material/Badge'
import NotificationsNoneIcon from '@mui/icons-material/NotificationsNone'
import Box from '@mui/material/Box'
import Typography from '@mui/material/Typography'
import Tooltip from '@mui/material/Tooltip'
import Button from '@mui/material/Button'
import Chip from '@mui/material/Chip'
import Menu from '@mui/material/Menu'
import MenuItem from '@mui/material/MenuItem'
import Divider from '@mui/material/Divider'
import GroupAddIcon from '@mui/icons-material/GroupAdd'
import DoneIcon from '@mui/icons-material/Done'
import NotInterestedIcon from '@mui/icons-material/NotInterested'
import { useDispatch, useSelector } from 'react-redux'
import {
  fetchInvitationsAPI,
  selectCurrentNotifications,
  updateBoardInvitationAPI,
  addNotification,
} from '~/redux/notifications/notificationsSlice'
import { socketIoInstance } from '~/socketClient'
import { selectCurrentUser } from '~/redux/user/userSlice'
import { useNavigate } from 'react-router-dom'

const BOARD_INVITATION_STATUS = {
  PENDING: 'PENDING',
  ACCEPTED: 'ACCEPTED',
  REJECTED: 'REJECTED',
}

function Notifications() {
  const [anchorEl, setAnchorEl] = useState(null)
  const open = Boolean(anchorEl)
  const navigate = useNavigate()

  const handleClickNotificationIcon = (event) => {
    setAnchorEl(event.currentTarget)
    // Khi click vào icon thông báo thì sẽ reset trạng thái thông báo mới
    setNewNotification(false)
  }
  const handleClose = () => {
    setAnchorEl(null)
  }

  const [newNotification, setNewNotification] = useState(false)

  const userId = useSelector((state) => selectCurrentUser(state)?._id)
  // Lấy dữ liệu currentNotifications từ redux
  const notifications = useSelector(selectCurrentNotifications)
  // Fetch lại danh sách các lời mời invitation
  const dispatch = useDispatch()

  useEffect(() => {
    if (!userId) return
    const request = dispatch(fetchInvitationsAPI(userId))

    const onReceiveInvitation = (invitation) => {
      if (invitation?.inviteeId === userId) {
        // 1. Thêm bảng ghi invitation mới nhận được vào redux
        dispatch(addNotification(invitation))
        // 2. Cập nhật trạng thái có thông báo mới
        setNewNotification(true)
      }
    }
    socketIoInstance.on('BE_USER_INVITED_TO_BOARD', onReceiveInvitation)
    // Cleanup function để huỷ lắng nghe sự kiện khi component unmount
    return () => {
      request.abort()
      socketIoInstance.off('BE_USER_INVITED_TO_BOARD', onReceiveInvitation)
    }
  }, [dispatch, userId])

  const updateBoardInvitation = async (status, invitationId) => {
    const result = await dispatch(updateBoardInvitationAPI({ status, invitationId }))
    const invitation = result.payload?.boardInvitation
    if (invitation?.status === BOARD_INVITATION_STATUS.ACCEPTED) {
      navigate(`/boards/${invitation.boardId}`)
    }
  }

  return (
    <Box>
      <Tooltip title="Notifications">
        <Badge
          color="warning"
          variant="dot"
          invisible={!newNotification}
          sx={{ cursor: 'pointer' }}
          id="basic-button-open-notification"
          aria-controls={open ? 'basic-notification-drop-down' : undefined}
          aria-haspopup="true"
          aria-expanded={open ? 'true' : undefined}
          onClick={handleClickNotificationIcon}
        >
          <NotificationsNoneIcon
            sx={{
              color: newNotification ? 'yellow' : 'white',
            }}
          />
        </Badge>
      </Tooltip>

      <Menu
        sx={{ mt: 2 }}
        id="basic-notification-drop-down"
        anchorEl={anchorEl}
        open={open}
        onClose={handleClose}
        slotProps={{ list: { 'aria-labelledby': 'basic-button-open-notification' } }}
      >
        {notifications.length === 0 && (
          <MenuItem sx={{ minWidth: 200 }}>You do not have any new notifications.</MenuItem>
        )}
        {notifications.map((notification, index) => (
          <Box key={notification._id}>
            <MenuItem
              sx={{
                minWidth: 200,
                maxWidth: 360,
                overflowY: 'auto',
              }}
            >
              <Box
                sx={{
                  maxWidth: '100%',
                  wordBreak: 'break-word',
                  whiteSpace: 'pre-wrap',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 1,
                }}
              >
                {/* Nội dung của thông báo */}
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                  <Box>
                    <GroupAddIcon fontSize="small" />
                  </Box>
                  <Box>
                    <strong>{notification.inviter?.displayName}</strong> had invited you to join the
                    board <strong>{notification.board?.title}</strong>
                  </Box>
                </Box>

                {notification.boardInvitation?.status === BOARD_INVITATION_STATUS.PENDING && (
                  <Box
                    sx={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: 1,
                      justifyContent: 'flex-end',
                    }}
                  >
                    <Button
                      className="interceptor-loading"
                      variant="contained"
                      color="success"
                      size="small"
                      onClick={() =>
                        updateBoardInvitation(BOARD_INVITATION_STATUS.ACCEPTED, notification._id)
                      }
                    >
                      Accept
                    </Button>
                    <Button
                      className="interceptor-loading"
                      variant="contained"
                      color="secondary"
                      size="small"
                      onClick={() =>
                        updateBoardInvitation(BOARD_INVITATION_STATUS.REJECTED, notification._id)
                      }
                    >
                      Reject
                    </Button>
                  </Box>
                )}

                {/* Khi Status của thông báo này là ACCEPTED hoặc REJECTED thì sẽ hiện thông tin đó lên */}
                <Box
                  sx={{ display: 'flex', alignItems: 'center', gap: 1, justifyContent: 'flex-end' }}
                >
                  {notification.boardInvitation?.status === BOARD_INVITATION_STATUS.ACCEPTED && (
                    <Chip icon={<DoneIcon />} label="Accepted" color="success" size="small" />
                  )}
                  {notification.boardInvitation?.status === BOARD_INVITATION_STATUS.REJECTED && (
                    <Chip icon={<NotInterestedIcon />} label="Rejected" size="small" />
                  )}
                </Box>

                {/* Thời gian của thông báo */}
                <Box sx={{ textAlign: 'right' }}>
                  <Typography component="span" variant="inherit" sx={{ fontSize: '13px' }}>
                    {moment(notification.createdAt).format('llll')}
                  </Typography>
                </Box>
              </Box>
            </MenuItem>
            {index !== notifications.length - 1 && <Divider />}
          </Box>
        ))}
      </Menu>
    </Box>
  )
}

export default Notifications

// Ghi chú từ trước Phase 04 về phiên bản cũ.
// Tạo func xử lí khi nhận được sự kiện real-time từ socket.io
// https://socket.io/how-to/use-with-react

// Nếu user hiện tại trong redux chính là invitee trong bản ghi invitation

// Lăng nghe sự kiện real-time từ server gửi về khi có lời mời mới

// Hàm cập nhật trạng thái lời mời board invitation

/* Khi Status của thông báo này là PENDING thì sẽ hiện 2 Button */

/* Cái đường kẻ Divider sẽ không cho hiện nếu là phần tử cuối */
