import { useId, useState } from 'react'
import Button from '@mui/material/Button'
import Dialog from '@mui/material/Dialog'
import DialogActions from '@mui/material/DialogActions'
import DialogContent from '@mui/material/DialogContent'
import DialogTitle from '@mui/material/DialogTitle'
import Stack from '@mui/material/Stack'
import TextField from '@mui/material/TextField'
import ArrowForwardOutlinedIcon from '@mui/icons-material/ArrowForwardOutlined'
import { useDispatch, useSelector } from 'react-redux'
import { toast } from 'react-toastify'
import {
  persistBoardOrder,
  selectCurrentActiveBoard,
  selectSavingOrder,
} from '~/redux/activeBoard/activeBoardSlice'
import { cardMoveOrder, realCardIds } from '~/redux/activeBoard/boardOrder'
import CardSidebarItem from './CardSidebarItem'

function CardMove({ card }) {
  const dispatch = useDispatch()
  const board = useSelector(selectCurrentActiveBoard)
  const saving = useSelector((state) => selectSavingOrder(state, card.boardId))
  const id = useId()
  const [destination, setDestination] = useState(null)
  const columns = board?.columns ?? []
  const source = columns.find(({ _id }) => _id === card.columnId)
  const target = columns.find(({ _id }) => _id === destination?.columnId)
  const lastPosition = target ? realCardIds(target.cards).filter((id) => id !== card._id).length : 0
  const position = Math.min(destination?.position ?? 0, lastPosition)
  const order = target && cardMoveOrder(columns, card, target._id, position)

  const close = () => setDestination(null)
  const open = () => {
    if (source) {
      setDestination({
        columnId: source._id,
        position: realCardIds(source.cards).indexOf(card._id),
      })
    }
  }
  const submit = async (event) => {
    event.preventDefault()
    if (!order || saving) return
    const result = await dispatch(persistBoardOrder(card.boardId, order))
    if (result?.meta.requestStatus === 'fulfilled') {
      close()
      toast.success('Card moved.')
    }
  }

  return (
    <>
      <CardSidebarItem component="button" type="button" aria-haspopup="dialog" onClick={open}>
        <ArrowForwardOutlinedIcon fontSize="small" />
        Move card
      </CardSidebarItem>
      <Dialog
        open={Boolean(destination)}
        onClose={close}
        fullWidth
        maxWidth="xs"
        aria-labelledby={id}
      >
        <DialogTitle id={id}>Move card</DialogTitle>
        <form onSubmit={submit}>
          <DialogContent>
            <Stack spacing={2}>
              <TextField
                autoFocus
                select
                fullWidth
                id={`${id}-column`}
                label="Destination column"
                value={target?._id ?? ''}
                onChange={(event) => setDestination({ columnId: event.target.value, position: 0 })}
                slotProps={{ select: { native: true } }}
              >
                {!target && (
                  <option value="" disabled>
                    Select a column
                  </option>
                )}
                {columns.map(({ _id, title }) => (
                  <option key={_id} value={_id}>
                    {title}
                  </option>
                ))}
              </TextField>
              <TextField
                select
                fullWidth
                id={`${id}-position`}
                label="Position"
                value={position}
                onChange={(event) =>
                  setDestination({ columnId: target._id, position: Number(event.target.value) })
                }
                disabled={!target}
                slotProps={{ select: { native: true } }}
              >
                {Array.from({ length: lastPosition + 1 }, (_, index) => (
                  <option key={index} value={index}>
                    {index + 1} of {lastPosition + 1}
                  </option>
                ))}
              </TextField>
            </Stack>
          </DialogContent>
          <DialogActions>
            <Button onClick={close}>Cancel</Button>
            <Button type="submit" variant="contained" disabled={!order} loading={saving}>
              {saving ? 'Moving…' : 'Move'}
            </Button>
          </DialogActions>
        </form>
      </Dialog>
    </>
  )
}

export default CardMove
