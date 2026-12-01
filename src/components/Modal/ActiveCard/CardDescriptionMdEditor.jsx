import { useState } from 'react'
import { useColorScheme } from '@mui/material/styles'
import MDEditor from '@uiw/react-md-editor'
import rehypeSanitize from 'rehype-sanitize'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import EditNoteIcon from '@mui/icons-material/EditNote'

// Apply the same sanitization to the preview and the saved card description.
const markdownPlugins = [rehypeSanitize]

function CardDescriptionMdEditor({ cardDescriptionProp, handleUpdateCardDescription }) {
  const { mode, systemMode } = useColorScheme()
  const colorMode = mode === 'system' ? systemMode : mode
  const [draft, setDraft] = useState(null)
  const description = cardDescriptionProp ?? ''

  const saveDescription = async () => {
    try {
      await handleUpdateCardDescription(draft)
      setDraft(null)
    } catch {
      // Axios already reports request errors. Preserve the draft for retry.
    }
  }

  return (
    <Box sx={{ mt: -4 }}>
      {draft !== null ? (
        <Box sx={{ mt: 5, display: 'flex', flexDirection: 'column', gap: 1 }}>
          <Box data-color-mode={colorMode}>
            <MDEditor
              value={draft}
              onChange={(value) => setDraft(value ?? '')}
              previewOptions={{ rehypePlugins: markdownPlugins }}
              height={400}
              preview="edit"
            />
          </Box>
          <Button
            sx={{ alignSelf: 'flex-end' }}
            onClick={saveDescription}
            className="interceptor-loading"
            type="button"
            variant="contained"
            size="small"
            color="info"
          >
            Save
          </Button>
        </Box>
      ) : (
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
          <Button
            sx={{ alignSelf: 'flex-end' }}
            onClick={() => setDraft(description)}
            type="button"
            variant="contained"
            color="info"
            size="small"
            startIcon={<EditNoteIcon />}
          >
            Edit
          </Button>
          <Box data-color-mode={colorMode}>
            <MDEditor.Markdown
              source={description}
              rehypePlugins={markdownPlugins}
              style={{
                whiteSpace: 'pre-wrap',
                padding: description ? '10px' : '0px',
                border: description ? '0.5px solid rgba(0, 0, 0, 0.2)' : 'none',
                borderRadius: '8px',
              }}
            />
          </Box>
        </Box>
      )}
    </Box>
  )
}

export default CardDescriptionMdEditor

// Ghi chú từ trước Phase 04 về phiên bản cũ.
/**
 * Vài ví dụ Markdown từ lib
 * https://codesandbox.io/embed/markdown-editor-for-react-izdd6?fontsize=14&hidenavigation=1&theme=dark
 */

// Lấy giá trị 'dark', 'light' hoặc 'system' mode từ MUI để support phần Markdown bên dưới: data-color-mode={mode}
// https://www.npmjs.com/package/@uiw/react-md-editor#support-dark-modenight-mode

// State xử lý chế độ Edit và chế độ View

// State xử lý giá trị markdown khi chỉnh sửa ở chế độ Edit (ở đây chúng ta sẽ không dùng trực tiếp prop cardDescriptionProp để tránh việc mất dữ liệu khi đang edit mà prop này thay đổi từ bên ngoài truyền vào)

// https://www.npmjs.com/package/@uiw/react-md-editor#security

// Có 3 giá trị để set tùy nhu cầu ['edit', 'live', 'preview']
// hideToolbar={true}
