import Alert from '@mui/material/Alert'
import Button from '@mui/material/Button'

export default function LazyLoadError() {
  return (
    <Alert
      severity="error"
      sx={{ m: 2 }}
      action={<Button onClick={() => window.location.reload()}>Reload</Button>}
    >
      Unable to load this part of the app. Reload to try again.
    </Alert>
  )
}
