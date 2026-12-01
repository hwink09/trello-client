import { useState } from 'react'
import TextField from '@mui/material/TextField'

function ToggleFocusInput({ value, onChangedValue, inputFontSize = '16px', ...props }) {
  const [draft, setDraft] = useState(null)

  const handleBlur = (event) => {
    const enteredValue = event.target.value
    const nextValue = enteredValue.trim()
    if (!nextValue || nextValue === value) {
      setDraft(null)
      return
    }

    Promise.resolve(onChangedValue(nextValue))
      .then(() => setDraft((current) => (current === enteredValue ? null : current)))
      .catch(() => {})
  }

  return (
    <TextField
      fullWidth
      variant="outlined"
      size="small"
      value={draft ?? value ?? ''}
      onChange={(event) => setDraft(event.target.value)}
      onBlur={handleBlur}
      {...props}
      sx={{
        '& input': { fontSize: inputFontSize, fontWeight: 'bold' },
        '& .MuiOutlinedInput-root': {
          backgroundColor: 'transparent',
          '& fieldset': { borderColor: 'transparent' },
        },
        '& .MuiOutlinedInput-root:hover': {
          borderColor: 'transparent',
          '& fieldset': { borderColor: 'transparent' },
        },
        '& .MuiOutlinedInput-root.Mui-focused': {
          backgroundColor: (theme) => (theme.palette.mode === 'dark' ? '#33485D' : 'white'),
          '& fieldset': { borderColor: 'primary.main' },
        },
        '& .MuiOutlinedInput-input': {
          px: '6px',
          overflow: 'hidden',
          whiteSpace: 'nowrap',
          textOverflow: 'ellipsis',
        },
      }}
    />
  )
}

export default ToggleFocusInput
