import Box from '@mui/material/Box'
import Chip from '@mui/material/Chip'
import DashboardIcon from '@mui/icons-material/Dashboard'
import VpnLockIcon from '@mui/icons-material/VpnLock'
import Tooltip from '@mui/material/Tooltip'
import useMediaQuery from '@mui/material/useMediaQuery'
import BoardUserGroup from './BoardUserGroup'
import InviteBoardUser from './InviteBoardUser'

const MENU_STYLES = {
  color: 'white',
  bgcolor: 'transparent',
  border: 'none',
  paddingX: '5px',
  borderRadius: '4px',
  '.MuiSvgIcon-root': {
    color: 'white',
  },
}
function BoardBar({ board }) {
  const compact = useMediaQuery((theme) => theme.breakpoints.down('md'))
  const mobile = useMediaQuery((theme) => theme.breakpoints.down('sm'))

  return (
    <Box
      component="nav"
      aria-label="Board controls"
      sx={{
        width: '100%',
        height: (theme) => theme.trello.boardBarHeight,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: { xs: 0.5, sm: 1 },
        px: { xs: 1, sm: 2 },
        bgcolor: (theme) => (theme.palette.mode === 'dark' ? '#34495e' : '#1976d2'),
      }}
    >
      <Box sx={{ display: 'flex', alignItems: 'center', gap: { xs: 0.5, sm: 1 }, minWidth: 0 }}>
        <Tooltip title={[board?.title, board?.description].filter(Boolean).join(' · ')}>
          <Chip
            sx={{ ...MENU_STYLES, minWidth: 0 }}
            icon={<DashboardIcon />}
            label={board?.title}
          />
        </Tooltip>
        <Chip
          sx={{ ...MENU_STYLES, flexShrink: 0, px: 0 }}
          size="small"
          icon={<VpnLockIcon />}
          label="Members only"
        />
      </Box>

      <Box sx={{ display: 'flex', alignItems: 'center', gap: { xs: 0.5, sm: 1 }, flexShrink: 0 }}>
        {/* Xử lí mời thành viên vào Board */}
        <InviteBoardUser boardId={board._id} />
        {/* Xử lí hiển thị danh sách thành viên của Board */}
        <BoardUserGroup boardUsers={board?.FE_allUsers} limit={mobile ? 0 : compact ? 2 : 4} />
      </Box>
    </Box>
  )
}

export default BoardBar
