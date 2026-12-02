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
  const [saving, setSaving] = useState(false)
  const description = cardDescriptionProp ?? ''

  const saveDescription = async () => {
    if (saving) return
    setSaving(true)
    try {
      await handleUpdateCardDescription(draft)
      setDraft(null)
    } catch {
      // Axios already reports request errors. Preserve the draft for retry.
    } finally {
      setSaving(false)
    }
  }

  return (
    <Box sx={{ mt: -4 }}>
      {draft !== null ? (
        <Box sx={{ mt: 5, display: 'flex', flexDirection: 'column', gap: 1 }}>
          <Box data-color-mode={colorMode} sx={{ overflowWrap: 'anywhere' }}>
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
            loading={saving}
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
