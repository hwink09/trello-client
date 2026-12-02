import { useState } from 'react'
import Box from '@mui/material/Box'
import Chip from '@mui/material/Chip'
import DashboardIcon from '@mui/icons-material/Dashboard'
import VpnLockIcon from '@mui/icons-material/VpnLock'
import AddToDriveIcon from '@mui/icons-material/AddToDrive'
import ElectricBoltIcon from '@mui/icons-material/ElectricBolt'
import FilterListIcon from '@mui/icons-material/FilterList'
import Tooltip from '@mui/material/Tooltip'
import IconButton from '@mui/material/IconButton'
import Menu from '@mui/material/Menu'
import MenuItem from '@mui/material/MenuItem'
import useMediaQuery from '@mui/material/useMediaQuery'
import MoreHorizIcon from '@mui/icons-material/MoreHoriz'
import { capitalizeFirstLetter } from '~/utils/formatters'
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
const unavailableActions = [
  { label: 'Add to Google Drive', Icon: AddToDriveIcon },
  { label: 'Automation', Icon: ElectricBoltIcon },
  { label: 'Filter', Icon: FilterListIcon },
]

function BoardBar({ board }) {
  const compact = useMediaQuery((theme) => theme.breakpoints.down('md'))
  const mobile = useMediaQuery((theme) => theme.breakpoints.down('sm'))
  const [anchor, setAnchor] = useState(null)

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
          sx={{ ...MENU_STYLES, display: { xs: 'none', sm: 'inline-flex' } }}
          icon={<VpnLockIcon />}
          label={capitalizeFirstLetter(board?.type)}
        />
      </Box>

      <Box sx={{ display: 'flex', alignItems: 'center', gap: { xs: 0.5, sm: 1 }, flexShrink: 0 }}>
        {compact ? (
          <>
            <Tooltip title="More board actions">
              <IconButton
                aria-label="More board actions"
                aria-haspopup="menu"
                aria-expanded={Boolean(anchor)}
                aria-controls={anchor ? 'board-actions-menu' : undefined}
                size="small"
                sx={{ color: 'white' }}
                onClick={(event) => setAnchor(event.currentTarget)}
              >
                <MoreHorizIcon fontSize="small" />
              </IconButton>
            </Tooltip>
            <Menu
              id="board-actions-menu"
              open={Boolean(anchor)}
              anchorEl={anchor}
              onClose={() => setAnchor(null)}
            >
              {mobile && <MenuItem disabled>{capitalizeFirstLetter(board?.type)} board</MenuItem>}
              {unavailableActions.map(({ label }) => (
                <MenuItem key={label} disabled>
                  {label}
                </MenuItem>
              ))}
            </Menu>
          </>
        ) : (
          unavailableActions.map(({ label, Icon }) => (
            <Chip key={label} sx={MENU_STYLES} icon={<Icon />} label={label} disabled />
          ))
        )}
        {/* Xử lí mời thành viên vào Board */}
        <InviteBoardUser boardId={board._id} />
        {/* Xử lí hiển thị danh sách thành viên của Board */}
        <BoardUserGroup boardUsers={board?.FE_allUsers} limit={mobile ? 0 : compact ? 2 : 4} />
      </Box>
    </Box>
  )
}

export default BoardBar
