import { useState } from 'react'
import Box from '@mui/material/Box'
import ModeSelect from '~/components/ModeSelect/ModeSelect'
import AppsIcon from '@mui/icons-material/Apps'
import trelloLogo from '~/assets/trello.svg?react'
import SvgIcon from '@mui/material/SvgIcon'
import Typography from '@mui/material/Typography'
import Profiles from './Menus/Profiles'
import Tooltip from '@mui/material/Tooltip'
import IconButton from '@mui/material/IconButton'
import Popover from '@mui/material/Popover'
import useMediaQuery from '@mui/material/useMediaQuery'
import SearchIcon from '@mui/icons-material/Search'
import { Link } from 'react-router-dom'
import Notifications from './Notifications/Notifications'
import AutoCompleteSearchBoard from './SearchBoards/AutoCompleteSearchBoard'

function AppBar() {
  const compactSearch = useMediaQuery((theme) => theme.breakpoints.down('md'))
  const [searchAnchor, setSearchAnchor] = useState(null)

  return (
    <Box
      component="header"
      sx={{
        width: '100%',
        height: (theme) => theme.trello.appBarHeight,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: { xs: 0.5, sm: 1, lg: 2 },
        px: { xs: 1, sm: 2 },
        bgcolor: (theme) => (theme.palette.mode === 'dark' ? '#3c2e50' : '#1565c0'),
      }}
    >
      <Box sx={{ display: 'flex', alignItems: 'center', gap: { xs: 0.5, sm: 1 } }}>
        <Tooltip title="Boards List">
          <IconButton
            component={Link}
            to="/boards"
            aria-label="Boards list"
            size="small"
            sx={{ color: 'white' }}
          >
            <AppsIcon />
          </IconButton>
        </Tooltip>

        <Link to="/" aria-label="Trello home">
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
            <SvgIcon
              component={trelloLogo}
              fontSize="small"
              inheritViewBox
              sx={{ color: 'white' }}
            />
            <Typography
              component="span"
              variant="inherit"
              sx={{
                display: { xs: 'none', sm: 'inline' },
                fontSize: '1.2rem',
                fontWeight: 'bold',
                color: 'white',
              }}
            >
              Trello
            </Typography>
          </Box>
        </Link>
      </Box>

      <Box sx={{ display: 'flex', alignItems: 'center', gap: { xs: 0.5, sm: 1, lg: 2 } }}>
        {/* Tìm kiếm nhanh một hoặc nhiều cái board  */}
        {compactSearch ? (
          <>
            <Tooltip title="Search boards">
              <IconButton
                aria-label="Search boards"
                aria-expanded={Boolean(searchAnchor)}
                aria-controls={searchAnchor ? 'board-search-popover' : undefined}
                size="small"
                sx={{ color: 'white' }}
                onClick={(event) => setSearchAnchor(event.currentTarget)}
              >
                <SearchIcon fontSize="small" />
              </IconButton>
            </Tooltip>
            <Popover
              id="board-search-popover"
              open={Boolean(searchAnchor)}
              anchorEl={searchAnchor}
              onClose={() => setSearchAnchor(null)}
              anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
              transformOrigin={{ vertical: 'top', horizontal: 'right' }}
              slotProps={{
                paper: {
                  sx: {
                    p: 1.5,
                    overflow: 'visible',
                    bgcolor: (theme) => (theme.palette.mode === 'dark' ? '#3c2e50' : '#1565c0'),
                  },
                },
              }}
            >
              <AutoCompleteSearchBoard autoFocus onSelect={() => setSearchAnchor(null)} />
            </Popover>
          </>
        ) : (
          <AutoCompleteSearchBoard />
        )}

        {/* Dark/Light/System Mode Switch */}
        <ModeSelect />

        {/* Xử lí hiện thị các thông báo - Notifications */}
        <Notifications />

        <Profiles />
      </Box>
    </Box>
  )
}

export default AppBar
