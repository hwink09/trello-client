import { useId, useRef, useState } from 'react'
import moment from 'moment'
import Box from '@mui/material/Box'
import Typography from '@mui/material/Typography'
import Avatar from '@mui/material/Avatar'
import TextField from '@mui/material/TextField'
import Tooltip from '@mui/material/Tooltip'
import Button from '@mui/material/Button'
import Alert from '@mui/material/Alert'

import { useSelector } from 'react-redux'
import { selectCurrentUser } from '~/redux/user/userSlice'
import { isCommentSubmitKey, submitCardComment } from './commentSubmission'

function CardActivitySection({ cardComments = [], onAddCardComment }) {
  const currentUser = useSelector(selectCurrentUser)
  const submittingRef = useRef(false)
  const inputRef = useRef(null)
  const inputId = useId()
  const [status, setStatus] = useState('ready')

  const handleSubmit = (event) => {
    event.preventDefault()
    return submitCardComment(inputRef.current, submittingRef, onAddCardComment, setStatus)
  }

  // Embedded comments have no server-generated ID.
  const commentKeyCounts = new Map()

  return (
    <Box sx={{ mt: 2 }}>
      {/* Xử lý thêm comment vào Card */}
      <Box
        component="form"
        onSubmit={handleSubmit}
        sx={{ display: 'flex', alignItems: 'flex-start', gap: 1, mb: 2 }}
      >
        <Avatar
          sx={{ width: 36, height: 36, mt: 0.5 }}
          aria-hidden="true"
          src={currentUser?.avatar}
        />
        <Box sx={{ flex: 1, minWidth: 0, display: 'grid', gap: 1 }}>
          <TextField
            id={inputId}
            label="Write a comment"
            fullWidth
            multiline
            minRows={2}
            required
            inputRef={inputRef}
            slotProps={{ htmlInput: { maxLength: 10000, readOnly: status === 'posting' } }}
            onKeyDown={(event) => {
              if (!isCommentSubmitKey(event)) return
              event.preventDefault()
              inputRef.current.form?.requestSubmit()
            }}
          />
          {status === 'failed' && (
            <Alert severity="error">Comment could not be posted. Try again.</Alert>
          )}
          <Button
            type="submit"
            variant="contained"
            loading={status === 'posting'}
            sx={{ justifySelf: 'start', minHeight: 36 }}
          >
            {status === 'posting' ? 'Posting…' : 'Post comment'}
          </Button>
        </Box>
      </Box>

      {/* Hiển thị danh sách các comments */}
      {cardComments.length === 0 && (
        <Typography variant="body2" sx={{ pl: 5.5, color: 'text.primary' }}>
          No comments yet.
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
                  bgcolor: 'background.paper',
                  p: '8px 12px',
                  mt: '4px',
                  border: 1,
                  borderColor: 'divider',
                  borderRadius: '4px',
                  wordBreak: 'break-word',
                  whiteSpace: 'pre-wrap',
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
