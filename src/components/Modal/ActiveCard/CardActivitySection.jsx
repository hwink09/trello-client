import { useRef } from 'react'
import moment from 'moment'
import Box from '@mui/material/Box'
import Typography from '@mui/material/Typography'
import Avatar from '@mui/material/Avatar'
import TextField from '@mui/material/TextField'
import Tooltip from '@mui/material/Tooltip'

import { useSelector } from 'react-redux'
import { selectCurrentUser } from '~/redux/user/userSlice'

function CardActivitySection({ cardComments = [], onAddCardComment }) {
  const currentUser = useSelector(selectCurrentUser)
  const submittingRef = useRef(false)

  const handleAddCardComment = (event) => {
    if (event.key !== 'Enter' || event.shiftKey || event.nativeEvent.isComposing) return
    event.preventDefault()

    const input = event.target
    const content = input.value.trim()
    if (!content || submittingRef.current) return
    submittingRef.current = true

    onAddCardComment({ content })
      .then(() => {
        if (input.value.trim() === content) input.value = ''
      })
      .catch(() => {})
      .finally(() => {
        submittingRef.current = false
      })
  }

  // Embedded comments have no server-generated ID.
  const commentKeyCounts = new Map()

  return (
    <Box sx={{ mt: 2 }}>
      {/* Xử lý thêm comment vào Card */}
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
        <Avatar
          sx={{ width: 36, height: 36, cursor: 'pointer' }}
          alt="hwinkdev"
          src={currentUser?.avatar}
        />
        <TextField
          fullWidth
          placeholder="Write a comment..."
          type="text"
          variant="outlined"
          multiline
          onKeyDown={handleAddCardComment}
        />
      </Box>

      {/* Hiển thị danh sách các comments */}
      {cardComments.length === 0 && (
        <Typography sx={{ pl: '45px', fontSize: '14px', fontWeight: '500', color: '#b1b1b1' }}>
          No activity found!
        </Typography>
      )}
      {cardComments.map((comment) => {
        const key = JSON.stringify([comment?.commentedAt, comment?.userId, comment?.content])
        const occurrence = commentKeyCounts.get(key) ?? 0
        commentKeyCounts.set(key, occurrence + 1)

        return (
          <Box
            sx={{ display: 'flex', gap: 1, width: '100%', mb: 1.5 }}
            key={`${key}:${occurrence}`}
          >
            <Tooltip title={comment?.userDisplayName}>
              <Avatar
                sx={{ width: 36, height: 36, cursor: 'pointer' }}
                alt={comment?.userDisplayName}
                src={comment?.userAvatar}
              />
            </Tooltip>
            <Box sx={{ flex: 1, minWidth: 0, overflowWrap: 'anywhere' }}>
              <Typography component="span" variant="inherit" sx={{ fontWeight: 'bold', mr: 1 }}>
                {comment?.userDisplayName}
              </Typography>

              <Typography component="span" variant="inherit" sx={{ fontSize: '12px' }}>
                {moment(comment?.commentedAt).format('llll')}
              </Typography>

              <Box
                sx={{
                  display: 'block',
                  bgcolor: (theme) => (theme.palette.mode === 'dark' ? '#33485D' : 'white'),
                  p: '8px 12px',
                  mt: '4px',
                  border: '0.5px solid rgba(0, 0, 0, 0.2)',
                  borderRadius: '4px',
                  wordBreak: 'break-word',
                  boxShadow: '0 0 1px rgba(0, 0, 0, 0.2)',
                }}
              >
                {comment?.content}
              </Box>
            </Box>
          </Box>
        )
      })}
    </Box>
  )
}

export default CardActivitySection
