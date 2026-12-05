import Box from '@mui/material/Box'
import { styled } from '@mui/material/styles'

const CardSidebarItem = styled(Box)(({ theme }) => ({
  display: 'flex',
  alignItems: 'center',
  gap: '6px',
  border: 0,
  textAlign: 'left',
  '&:focus-visible, &:focus-within': { outline: '2px solid', outlineOffset: 2 },
  '&:is(button, label)': { cursor: 'pointer' },
  '&[aria-disabled=true]': { opacity: 0.6 },
  fontSize: '14px',
  fontWeight: '600',
  color: theme.palette.mode === 'dark' ? '#90caf9' : '#172b4d',
  backgroundColor: theme.palette.mode === 'dark' ? '#2f3542' : '#091e420f',
  padding: '10px',
  borderRadius: '4px',
  '&:hover': {
    backgroundColor: theme.palette.mode === 'dark' ? '#33485D' : theme.palette.grey[300],
    '&.active': {
      color: theme.palette.mode === 'dark' ? '#000000de' : '#0c66e4',
      backgroundColor: theme.palette.mode === 'dark' ? '#90caf9' : '#e9f2ff',
    },
  },
}))

export default CardSidebarItem
