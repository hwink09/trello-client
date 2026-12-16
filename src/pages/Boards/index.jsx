import { useRef, useState, useEffect } from 'react'
import Alert from '@mui/material/Alert'
import Button from '@mui/material/Button'
import AppBar from '~/components/AppBar/AppBar'
import PageLoadingSpinner from '~/components/Loading/PageLoadingSpinner'
import Container from '@mui/material/Container'
import Box from '@mui/material/Box'
import Typography from '@mui/material/Typography'
import Stack from '@mui/material/Stack'
import Divider from '@mui/material/Divider'
import SpaceDashboardIcon from '@mui/icons-material/SpaceDashboard'
import ArrowRightIcon from '@mui/icons-material/ArrowRight'
import Card from '@mui/material/Card'
import CardContent from '@mui/material/CardContent'
import Pagination from '@mui/material/Pagination'
import PaginationItem from '@mui/material/PaginationItem'
import { Link, useLocation } from 'react-router-dom'
import { useSelector } from 'react-redux'
import randomColor from 'randomcolor'
import SidebarCreateBoardModal from './create'

import { styled } from '@mui/material/styles'
import { fetchBoardsAPI } from '~/apis'
import { selectCurrentUser } from '~/redux/user/userSlice'
import { boardPagination, clearBoardSearch } from '~/utils/boardPagination'
// Styles của mấy cái Sidebar item menu, anh gom lại ra đây cho gọn.
const SidebarItem = styled(Box)(({ theme }) => ({
  display: 'flex',
  alignItems: 'center',
  gap: '8px',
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

function Boards() {
  const [result, setResult] = useState(null)
  const [reload, setReload] = useState(0)
  const { search } = useLocation()
  const userId = useSelector((state) => selectCurrentUser(state)?._id)
  const needsHeadingFocusRef = useRef(false)
  const headingRef = useRef(null)

  const afterBoardCreate = () => {
    needsHeadingFocusRef.current = true
    setReload((count) => count + 1)
  }

  useEffect(() => {
    if (result?.reload === reload && headingRef.current && needsHeadingFocusRef.current) {
      headingRef.current.focus()
      needsHeadingFocusRef.current = false
    }
  }, [result, reload])

  useEffect(() => {
    const request = new AbortController()
    fetchBoardsAPI(search, { signal: request.signal })
      .then((data) => {
        if (!request.signal.aborted) setResult({ data, search, reload, userId })
      })
      .catch(() => {
        if (!request.signal.aborted) setResult({ error: true, search, reload, userId })
      })
    return () => request.abort()
  }, [search, reload, userId])

  if (!result || result.search !== search || result.reload !== reload || result.userId !== userId) {
    return <PageLoadingSpinner caption="Loading Boards..." />
  }
  if (result.error) {
    return (
      <Alert
        severity="error"
        action={<Button onClick={() => setReload((count) => count + 1)}>Retry</Button>}
      >
        Unable to load your boards.
      </Alert>
    )
  }

  const { boards, totalBoards } = result.data
  const { page, count, searchForPage } = boardPagination(search, totalBoards)
  const hasFilter = Boolean(new URLSearchParams(search).get('q[title]'))
  const showFirstBoard = !hasFilter && totalBoards === 0

  return (
    <Container
      disableGutters
      maxWidth={false}
      sx={{
        height: '100dvh',
        display: 'grid',
        gridTemplateColumns: 'minmax(0, 1fr)',
        gridTemplateRows: 'auto minmax(0, 1fr)',
      }}
    >
      <AppBar />
      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: {
            xs: 'minmax(0, 1fr)',
            sm: '200px minmax(0, 1fr)',
            md: '240px minmax(0, 1fr)',
          },
          gridTemplateRows: { xs: 'auto minmax(0, 1fr)', sm: 'minmax(0, 1fr)' },
          pt: { xs: 2, sm: 4 },
          pl: { sm: 2 },
        }}
      >
        <Box sx={{ alignSelf: 'start', px: { xs: 2, sm: 0 }, mb: { xs: 2, sm: 0 } }}>
          <Stack direction="column" spacing={1}>
            <SidebarItem className="active">
              <SpaceDashboardIcon fontSize="small" />
              Boards
            </SidebarItem>
          </Stack>
          {!showFirstBoard && (
            <>
              <Divider sx={{ my: 1 }} />
              <SidebarCreateBoardModal afterBoardCreate={afterBoardCreate} />
            </>
          )}
        </Box>

        <Box component="main" sx={{ display: 'flex', flexDirection: 'column', minHeight: 0 }}>
          <Box sx={{ flex: 1, minHeight: 0, overflowY: 'auto', px: 2, pb: 1 }}>
            <Typography
              ref={headingRef}
              tabIndex={-1}
              component="h1"
              variant="h4"
              sx={{ fontWeight: 'bold', mb: 3 }}
            >
              Your boards:
            </Typography>

            {boards.length === 0 && (
              <Stack spacing={1.5} sx={{ alignItems: 'flex-start' }}>
                <Typography color="text.primary">
                  {showFirstBoard
                    ? 'You don’t have any boards yet.'
                    : totalBoards === 0
                      ? 'No boards match your search.'
                      : 'There are no boards on this page.'}
                </Typography>
                {showFirstBoard ? (
                  <SidebarCreateBoardModal prominent afterBoardCreate={afterBoardCreate} />
                ) : (
                  <Button
                    component={Link}
                    variant="outlined"
                    onClick={(event) => {
                      if (!event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey) {
                        needsHeadingFocusRef.current = true
                      }
                    }}
                    to={`/boards${totalBoards === 0 ? clearBoardSearch(search) : searchForPage(1)}`}
                  >
                    {totalBoards === 0 ? 'Clear search' : 'Go to first page'}
                  </Button>
                )}
              </Stack>
            )}

            {boards.length > 0 && (
              <Box
                sx={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fill, minmax(min(100%, 220px), 1fr))',
                  gap: 2,
                }}
              >
                {boards.map((b) => (
                  <Card key={b._id} sx={{ minWidth: 0 }}>
                    <Box
                      sx={{ height: '50px', backgroundColor: randomColor({ seed: b._id }) }}
                    ></Box>

                    <CardContent sx={{ p: 1.5, '&:last-child': { p: 1.5 } }}>
                      <Typography gutterBottom variant="h6" component="div" noWrap title={b.title}>
                        {b?.title}
                      </Typography>
                      <Typography
                        variant="body2"
                        color="text.secondary"
                        sx={{
                          overflow: 'hidden',
                          whiteSpace: 'nowrap',
                          textOverflow: 'ellipsis',
                        }}
                      >
                        {b?.description}
                      </Typography>
                      <Box
                        component={Link}
                        to={`/boards/${b._id}`}
                        sx={{
                          mt: 1,
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'flex-end',
                          color: 'primary.main',
                          '&:hover': { color: 'primary.light' },
                        }}
                      >
                        Go to board <ArrowRightIcon fontSize="small" />
                      </Box>
                    </CardContent>
                  </Card>
                ))}
              </Box>
            )}
          </Box>

          {/* Trường hợp gọi API và có totalBoards trong Database trả về thì render khu vực phân trang  */}
          {totalBoards > 0 && (
            <Box
              sx={{
                flexShrink: 0,
                px: 2,
                py: 1.5,
                borderTop: 1,
                borderColor: 'divider',
                display: 'flex',
                alignItems: 'center',
                justifyContent: { xs: 'center', sm: 'flex-end' },
              }}
            >
              <Pagination
                size="medium"
                sx={{ '& .MuiPagination-ul': { justifyContent: { xs: 'center', sm: 'flex-end' } } }}
                color="secondary"
                showFirstButton
                showLastButton
                // Giá trị prop count của component Pagination là để hiển thị tổng số lượng page, công thức là lấy Tổng số lượng bản ghi chia cho số lượng bản ghi muốn hiển thị trên 1 page (ví dụ thường để 12, 24, 26, 48...vv). sau cùng là làm tròn số lên bằng hàm Math.ceil
                count={count}
                // Giá trị của page hiện tại đang đứng
                page={page}
                // Render các page item và đồng thời cũng là những cái link để chúng ta click chuyển trang
                renderItem={(item) => (
                  <PaginationItem
                    component={Link}
                    to={`/boards${searchForPage(item.page)}`}
                    {...item}
                  />
                )}
              />
            </Box>
          )}
        </Box>
      </Box>
    </Container>
  )
}

export default Boards
