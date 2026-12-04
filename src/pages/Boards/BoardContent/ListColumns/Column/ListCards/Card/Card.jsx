import Box from '@mui/material/Box'
import IconButton from '@mui/material/IconButton'
import CardActionArea from '@mui/material/CardActionArea'
import DragIndicatorIcon from '@mui/icons-material/DragIndicator'
import Typography from '@mui/material/Typography'
import MuiCard from '@mui/material/Card'
import CardActions from '@mui/material/CardActions'
import CardContent from '@mui/material/CardContent'
import CardMedia from '@mui/material/CardMedia'
import GroupIcon from '@mui/icons-material/Group'
import CommentIcon from '@mui/icons-material/Comment'
import AttachmentIcon from '@mui/icons-material/Attachment'

import { useSortable } from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'

import { useDispatch } from 'react-redux'
import { openActiveCard } from '~/redux/activeCard/activeCardSlice'

function Card({ card, overlay = false }) {
  const dispatch = useDispatch()

  const setActiveCard = () => dispatch(openActiveCard(card))

  const disabled = overlay || card.FE_PlaceholderCard
  const {
    attributes,
    listeners,
    setNodeRef,
    setActivatorNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({
    id: overlay ? `overlay-${card._id}` : card._id,
    disabled: { draggable: disabled, droppable: disabled },
    data: { ...card },
  })
  const { onKeyDown, ...pointerListeners } = listeners ?? {}

  const sortableStyles = {
    // touchAction: 'none',
    // Nếu sử dụng CSS.Transform như docs sẽ bị lõi kiểu stretch
    // https://github.com/clauderic/dnd-kit/issues/117
    transform: CSS.Translate.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : undefined,
    border: isDragging ? '1px solid #2ecc71' : undefined,
  }
  const hasCardActions =
    !!card?.memberIds?.length || !!card?.comments?.length || !!card?.attachments?.length

  return (
    <MuiCard
      ref={setNodeRef}
      style={sortableStyles}
      {...pointerListeners}
      inert={overlay || undefined}
      sx={{
        position: 'relative',
        boxShadow: '0 1px 1px rgba(0, 0, 0, 0.2)',
        overflow: 'unset',
        display: card?.FE_PlaceholderCard ? 'none' : 'block',
        border: '1px solid transparent',
      }}
    >
      <CardActionArea
        id={disabled ? undefined : `open-card-${card._id}`}
        onClick={setActiveCard}
        aria-label={`Open card ${card.title}`}
        sx={{ '&.Mui-focusVisible': { outline: '2px solid', outlineOffset: -2 } }}
      >
        {card?.cover && (
          <CardMedia component="span" sx={{ display: 'block', height: 140 }} image={card?.cover} />
        )}
        <CardContent component="span" sx={{ display: 'block', p: 1.5, pr: 5 }}>
          <Typography component="span" sx={{ overflowWrap: 'anywhere' }}>
            {card?.title}
          </Typography>
        </CardContent>
        {hasCardActions && (
          <CardActions component="span" sx={{ px: 1.5 }}>
            {[
              { count: card.memberIds?.length, name: 'Members', Icon: GroupIcon },
              { count: card.comments?.length, name: 'Comments', Icon: CommentIcon },
              { count: card.attachments?.length, name: 'Attachments', Icon: AttachmentIcon },
            ].map(({ count, name, Icon }) =>
              count ? (
                <Box
                  key={name}
                  component="span"
                  title={name}
                  sx={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 0.5,
                    color: 'text.secondary',
                  }}
                >
                  <Icon fontSize="small" />
                  {count}
                </Box>
              ) : null,
            )}
          </CardActions>
        )}
      </CardActionArea>
      {!disabled && (
        <IconButton
          size="small"
          {...attributes}
          aria-label={`Move card ${card.title}`}
          ref={setActivatorNodeRef}
          onKeyDown={onKeyDown}
          sx={{ position: 'absolute', top: 4, right: 4, bgcolor: 'background.paper' }}
        >
          <DragIndicatorIcon fontSize="small" />
        </IconButton>
      )}
    </MuiCard>
  )
}

export default Card
