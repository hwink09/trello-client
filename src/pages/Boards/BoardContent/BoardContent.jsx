import { useState } from 'react'
import Box from '@mui/material/Box'
import {
  DndContext,
  DragOverlay,
  KeyboardSensor,
  closestCorners,
  defaultDropAnimationSideEffects,
  pointerWithin,
  useSensor,
  useSensors,
} from '@dnd-kit/core'
import { arrayMove, sortableKeyboardCoordinates } from '@dnd-kit/sortable'
import { MouseSensor, TouchSensor } from '~/customLibs/DndKitSensors'
import { generatePlaceholderCard } from '~/utils/formatters'
import ListColumns from './ListColumns/ListColumns'
import Column from './ListColumns/Column/Column'
import Card from './ListColumns/Column/ListCards/Card/Card'

const dropAnimation = {
  sideEffects: defaultDropAnimationSideEffects({ styles: { active: { opacity: 0.5 } } }),
}

const findColumnByCardId = (columns, cardId) =>
  columns.find((column) => column.cards.some((card) => card._id === cardId))

const findDropColumn = (columns, targetId) =>
  findColumnByCardId(columns, targetId) ?? columns.find(({ _id }) => _id === targetId)

// Columns and cards share one DndContext but have different keyboard drop targets.
function keyboardTargets(active, containers) {
  const movingCard = Boolean(active?.data.current?.columnId)
  return containers.filter(({ data }) =>
    movingCard
      ? (data.current?.columnId && !data.current.FE_PlaceholderCard) || data.current?.emptyColumn
      : !data.current?.columnId,
  )
}

function keyboardCoordinates(event, { context, ...args }) {
  const { active, over, collisionRect, droppableContainers, droppableRects } = context
  if (!active || !collisionRect) return

  const vertical = event.code === 'ArrowUp' || event.code === 'ArrowDown'
  const movingCard = Boolean(active.data.current?.columnId)
  const current = over ?? active
  const currentColumnId = current.data.current?.columnId ?? current.id
  const targets = keyboardTargets(active, droppableContainers.getEnabled()).filter((target) => {
    if (!movingCard) return !vertical
    const targetColumnId = target.data.current?.columnId ?? target.id
    return vertical === (targetColumnId === currentColumnId)
  })

  return sortableKeyboardCoordinates(event, {
    ...args,
    context: {
      ...context,
      droppableRects: keyboardRects(active, collisionRect, droppableRects),
      droppableContainers: {
        get: (id) => droppableContainers.get(id),
        getEnabled: () => targets,
      },
    },
  })
}

function keyboardRects(active, { width, height }, rects) {
  if (!active.data.current?.columnId) return rects
  // The empty-column pointer target spans the board height. Compare keyboard targets
  // from their top-left anchors so that a tall target is still reachable with one arrow key.
  return new Map([...rects].map(([id, rect]) => [id, { ...rect, width, height }]))
}

const dragName = (item) => item.data.current?.title ?? item.id
const announcements = {
  onDragStart: ({ active }) => `Picked up ${dragName(active)}.`,
  onDragOver: ({ active, over }) =>
    over
      ? `${dragName(active)} is over ${dragName(over)}.`
      : `${dragName(active)} has no drop target.`,
  onDragEnd: ({ active, over }) =>
    over ? `Dropped ${dragName(active)} over ${dragName(over)}.` : `Returned ${dragName(active)}.`,
  onDragCancel: ({ active }) => `Cancelled moving ${dragName(active)}.`,
}

function getCardDrop(active, over) {
  const translated = active.rect.current.translated
  return {
    cardId: active.id,
    targetId: over.id,
    belowTarget: translated && translated.top > over.rect.top + over.rect.height,
  }
}

function withCards(column, cards) {
  const nextCards = cards.length ? cards : [generatePlaceholderCard(column)]
  return { ...column, cards: nextCards, cardOrderIds: nextCards.map((card) => card._id) }
}

function moveCard(columns, source, target, { cardId, targetId, belowTarget }) {
  if (cardId === targetId) return columns

  const card = source.cards.find(({ _id }) => _id === cardId)
  const cards = target.cards.filter(
    ({ _id, FE_PlaceholderCard }) => _id !== cardId && !FE_PlaceholderCard,
  )
  const overIndex = cards.findIndex(({ _id }) => _id === targetId)
  const insertAt = overIndex < 0 ? cards.length : overIndex + (belowTarget ? 1 : 0)
  const nextTarget = withCards(
    target,
    cards.toSpliced(insertAt, 0, { ...card, columnId: target._id }),
  )

  return columns.map((column) => {
    if (column === target) return nextTarget
    if (column === source)
      return withCards(
        source,
        source.cards.filter(({ _id }) => _id !== cardId),
      )
    return column
  })
}

function BoardContent({
  boardId,
  columns,
  savingOrder,
  moveColumns,
  moveCardInTheSameColumn,
  moveCardToDifferentColumn,
}) {
  const mouseSensor = useSensor(MouseSensor, { activationConstraint: { distance: 10 } })
  const touchSensor = useSensor(TouchSensor, { activationConstraint: { delay: 250, tolerance: 5 } })
  const keyboardSensor = useSensor(KeyboardSensor, { coordinateGetter: keyboardCoordinates })
  const sensors = useSensors(mouseSensor, touchSensor, keyboardSensor)

  const [drag, setDrag] = useState(null)
  // Discard stale drag previews when the shared board columns change.
  const orderedColumns = drag?.sourceColumns === columns ? drag.preview : columns

  const handleDragStart = ({ active }) => {
    const item = active.data.current
    if (savingOrder || !item || item.FE_PlaceholderCard) return
    setDrag({ item, originColumnId: item.columnId, sourceColumns: columns, preview: columns })
  }

  const handleDragOver = ({ activatorEvent, active, over }) => {
    // Keep the keyboard activator mounted until a cross-column move is committed.
    if (activatorEvent instanceof KeyboardEvent || !drag?.originColumnId || !over) return

    const drop = getCardDrop(active, over)
    setDrag((current) => {
      if (!current) return current
      const preview = current.sourceColumns === columns ? current.preview : columns
      const source = findColumnByCardId(preview, drop.cardId)
      const target = findDropColumn(preview, drop.targetId)
      if (!source || !target || source === target) return current

      return {
        ...current,
        sourceColumns: columns,
        preview: moveCard(preview, source, target, drop),
      }
    })
  }

  const handleDragEnd = ({ active, over }) => {
    setDrag(null)
    if (savingOrder || !drag || !over) return

    if (!drag.originColumnId) {
      const from = columns.findIndex(({ _id }) => _id === active.id)
      const to = columns.findIndex(({ _id }) => _id === over.id)
      if (from >= 0 && to >= 0 && from !== to) moveColumns(arrayMove(columns, from, to))
      return
    }

    const source = findColumnByCardId(orderedColumns, active.id)
    const target = findDropColumn(orderedColumns, over.id)
    const origin = columns.find(({ _id }) => _id === drag.originColumnId)
    if (!source || !target || !origin) return

    if (origin._id !== target._id) {
      // The preview can already contain the card in its destination. Persist from its original column.
      const nextColumns = moveCard(orderedColumns, source, target, getCardDrop(active, over))
      moveCardToDifferentColumn(active.id, origin._id, target._id, nextColumns)
      return
    }

    const from = origin.cards.findIndex(({ _id }) => _id === active.id)
    const to = origin.cards.findIndex(({ _id }) => _id === over.id)
    if (from >= 0 && to >= 0 && from !== to) {
      moveCardInTheSameColumn(arrayMove(origin.cards, from, to), origin._id)
    }
  }

  const collisionDetection = (args) => {
    if (!args.pointerCoordinates) {
      return closestCorners({
        ...args,
        droppableContainers: keyboardTargets(args.active, args.droppableContainers),
        droppableRects: keyboardRects(args.active, args.collisionRect, args.droppableRects),
      })
    }

    if (!drag?.originColumnId) {
      return closestCorners({
        ...args,
        droppableContainers: args.droppableContainers.filter(({ data }) => !data.current?.columnId),
      })
    }

    const collisions = pointerWithin(args)
    const column = orderedColumns.find(({ _id }) => _id === collisions[0]?.id)
    if (!column) return collisions

    // Rank cards within the hovered column and fall back to the column when it has no measured cards.
    const cards = closestCorners({
      ...args,
      droppableContainers: args.droppableContainers.filter(({ id }) =>
        column.cardOrderIds.includes(id),
      ),
    })
    return cards.length ? cards : collisions
  }

  return (
    <DndContext
      accessibility={{ announcements }}
      sensors={sensors}
      collisionDetection={collisionDetection}
      onDragStart={handleDragStart}
      onDragOver={handleDragOver}
      onDragEnd={handleDragEnd}
      onDragCancel={() => setDrag(null)}
    >
      <Box
        sx={{
          bgcolor: (theme) => (theme.palette.mode === 'dark' ? '#34495e' : '#1976d2'),
          width: '100%',
          height: (theme) => theme.trello.boardContentHeight,
          p: '10px 0',
        }}
      >
        <ListColumns boardId={boardId} columns={orderedColumns} />
        <DragOverlay dropAnimation={dropAnimation} style={{ pointerEvents: 'none' }}>
          {drag &&
            (drag.originColumnId ? (
              <Card card={drag.item} overlay />
            ) : (
              <Column column={drag.item} overlay />
            ))}
        </DragOverlay>
      </Box>
    </DndContext>
  )
}

export default BoardContent
