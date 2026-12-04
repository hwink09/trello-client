import Box from '@mui/material/Box'
import CircularProgress from '@mui/material/CircularProgress'
import Typography from '@mui/material/Typography'

function PageLoadingSpinner({ caption }) {
  return (
    <Box
      role="status"
      sx={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 2,
        width: '100%',
        minHeight: '100dvh',
        px: 2,
      }}
    >
      <CircularProgress aria-hidden="true" />
      <Typography>{caption}</Typography>
    </Box>
  )
}

export default PageLoadingSpinner
