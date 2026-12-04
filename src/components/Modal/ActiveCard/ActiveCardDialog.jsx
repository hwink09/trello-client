import { Suspense } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import Box from '@mui/material/Box'
import CircularProgress from '@mui/material/CircularProgress'
import Dialog from '@mui/material/Dialog'
import DialogContent from '@mui/material/DialogContent'
import IconButton from '@mui/material/IconButton'
import useMediaQuery from '@mui/material/useMediaQuery'
import CancelIcon from '@mui/icons-material/Cancel'
import { lazyWithReload } from '~/customLibs/lazyWithReload'
import {
  clearAndHideCurrentActiveCard,
  selectCurrentActiveCard,
} from '~/redux/activeCard/activeCardSlice'

const ActiveCard = lazyWithReload(() => import('./ActiveCard'))

export default function ActiveCardDialog() {
  const dispatch = useDispatch()
  const card = useSelector(selectCurrentActiveCard)
  const fullScreen = useMediaQuery((theme) => theme.breakpoints.down('sm'))

  if (!card) return null

  const close = () => {
    dispatch(clearAndHideCurrentActiveCard())
    requestAnimationFrame(() => {
      // After a cross-column move, the original trigger may have been replaced.
      if (document.activeElement === document.body) {
        document.getElementById(`open-card-${card._id}`)?.focus()
      }
    })
  }

  return (
    <Dialog
      open
      fullScreen={fullScreen}
      fullWidth
      maxWidth={false}
      onClose={close}
      aria-label={card.title ?? 'Card details'}
      slotProps={{
        paper: {
          sx: (theme) => ({
            maxWidth: 900,
            borderRadius: { xs: 0, sm: 2 },
            backgroundImage: 'none',
            bgcolor: '#fff',
            ...theme.applyStyles('dark', { bgcolor: '#1A2027' }),
          }),
        },
      }}
    >
      <Box sx={{ display: 'flex', justifyContent: 'flex-end', px: 1, pt: 0.5 }}>
        <IconButton aria-label="Close card details" color="error" onClick={close}>
          <CancelIcon />
        </IconButton>
      </Box>
      <Suspense
        fallback={
          <DialogContent sx={{ display: 'grid', placeItems: 'center', py: 4 }}>
            <CircularProgress aria-label="Loading card details" />
          </DialogContent>
        }
      >
        <ActiveCard key={card._id} />
      </Suspense>
    </Dialog>
  )
}
