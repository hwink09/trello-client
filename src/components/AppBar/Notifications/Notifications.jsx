import { useEffect, useRef, useState } from 'react'
import moment from 'moment'
import Badge from '@mui/material/Badge'
import IconButton from '@mui/material/IconButton'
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
  markNotificationsRead,
  selectNotificationsForUser,
  updateBoardInvitationAPI,
} from '~/redux/notifications/notificationsSlice'
import { socketIoInstance } from '~/socketClient'
import { selectCurrentUser } from '~/redux/user/userSlice'
import { getSessionVersion } from '~/utils/authorizeAxios'
import { useNavigate } from 'react-router-dom'
import { subscribeToInvitations } from './subscribeToInvitations'

const BOARD_INVITATION_STATUS = {
  PENDING: 'PENDING',
  ACCEPTED: 'ACCEPTED',
  REJECTED: 'REJECTED',
}

function NotificationMenu({ userId }) {
  const [anchorEl, setAnchorEl] = useState(null)
  const open = Boolean(anchorEl)
  const navigate = useNavigate()

  const handleClickNotificationIcon = (event) => {
    setAnchorEl(event.currentTarget)
    // Khi click vào icon thông báo thì sẽ reset trạng thái thông báo mới
    dispatch(markNotificationsRead())
  }
  const handleClose = () => {
    setAnchorEl(null)
  }

  // Lấy dữ liệu currentNotifications từ redux
  const {
    currentNotifications: notifications,
    pendingInvitations,
    status,
    hasUnread,
  } = useSelector((state) => selectNotificationsForUser(state, userId))
  const dispatch = useDispatch()
  const subscriptionRef = useRef(null)

  useEffect(() => {
    const subscription = subscribeToInvitations({ userId, dispatch, socket: socketIoInstance })
    subscriptionRef.current = subscription
    return () => {
      subscriptionRef.current = null
      subscription.stop()
    }
  }, [dispatch, userId])

  const updateBoardInvitation = async (status, invitationId) => {
    const subscription = subscriptionRef.current
    const sessionVersion = getSessionVersion()
    const result = await dispatch(updateBoardInvitationAPI({ status, invitationId, userId }))
    if (subscription !== subscriptionRef.current || sessionVersion !== getSessionVersion()) return
    if (result.payload === 'refresh') subscription?.refresh()
    const invitation = result.payload?.boardInvitation
    if (invitation?.status === BOARD_INVITATION_STATUS.ACCEPTED) {
      navigate(`/boards/${invitation.boardId}`)
    }
  }

  return (
    <Box>
      <Tooltip title="Notifications">
        <IconButton
          size="small"
          aria-label="Notifications"
          id="basic-button-open-notification"
          aria-controls={open ? 'basic-notification-drop-down' : undefined}
          aria-haspopup="menu"
          aria-expanded={open}
          onClick={handleClickNotificationIcon}
        >
          <Badge color="warning" variant="dot" invisible={!hasUnread}>
            <NotificationsNoneIcon sx={{ color: hasUnread ? 'yellow' : 'white' }} />
          </Badge>
        </IconButton>
      </Tooltip>

      <Menu
        sx={{ mt: 2 }}
        id="basic-notification-drop-down"
        anchorEl={anchorEl}
        open={open}
        onClose={handleClose}
        slotProps={{ list: { 'aria-labelledby': 'basic-button-open-notification' } }}
      >
        {(status === 'idle' || status === 'loading') && (
          <MenuItem disabled role="status" sx={{ minWidth: 200 }}>
            {notifications.length ? 'Refreshing notifications…' : 'Loading notifications…'}
          </MenuItem>
        )}
        {status === 'error' && (
          <MenuItem onClick={() => subscriptionRef.current?.refresh()}>
            Could not load notifications. Retry
          </MenuItem>
        )}
        {status === 'ready' && notifications.length === 0 && (
          <MenuItem disabled sx={{ minWidth: 200 }}>
            You do not have any notifications.
          </MenuItem>
        )}
        {(open ? notifications : []).map((notification, index) => (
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
                      disabled={Boolean(pendingInvitations[notification._id])}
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
                      disabled={Boolean(pendingInvitations[notification._id])}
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

function Notifications() {
  const userId = useSelector((state) => selectCurrentUser(state)?._id)
  return userId ? <NotificationMenu key={userId} userId={userId} /> : null
}

export default Notifications
