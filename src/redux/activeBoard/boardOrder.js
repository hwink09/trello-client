import { generatePlaceholderCard } from '~/utils/formatters'

function inExactOrder(items, ids) {
  if (items.length !== ids.length || new Set(ids).size !== ids.length) return null
  const byId = new Map(items.map((item) => [item._id, item]))
  const ordered = ids.map((id) => byId.get(id))
  return ordered.every(Boolean) ? ordered : null
}

const realCards = (cards) => cards.filter((card) => !card.FE_PlaceholderCard)
export const realCardIds = (cards) => realCards(cards).map(({ _id }) => _id)

export function withCards(column, cards) {
  const visibleCards = cards.length ? cards : [generatePlaceholderCard(column)]
  return { ...column, cards: visibleCards, cardOrderIds: visibleCards.map(({ _id }) => _id) }
}

export function cardOrderChange(cardId, sourceId, targetId, sourceOrder, targetOrder) {
  return sourceId === targetId
    ? { columnId: targetId, cardOrderIds: targetOrder }
    : {
        currentCardId: cardId,
        prevColumnId: sourceId,
        prevCardOrderIds: sourceOrder,
        nextColumnId: targetId,
        nextCardOrderIds: targetOrder,
      }
}

export function cardMoveOrder(columns, card, targetId, position) {
  const source = columns.find(({ _id }) => _id === card.columnId)
  const target = columns.find(({ _id }) => _id === targetId)
  if (!source || !target) return null
  const sourceIds = realCardIds(source.cards)
  const sourcePosition = sourceIds.indexOf(card._id)
  const targetIds = realCardIds(target.cards).filter((id) => id !== card._id)
  if (
    sourcePosition < 0 ||
    !Number.isInteger(position) ||
    position < 0 ||
    position > targetIds.length ||
    (source === target && sourcePosition === position)
  )
    return null
  return cardOrderChange(
    card._id,
    source._id,
    target._id,
    sourceIds.filter((id) => id !== card._id),
    targetIds.toSpliced(position, 0, card._id),
  )
}

export function columnMoveOrder(columns, columnId, offset) {
  const ids = columns.map(({ _id }) => _id)
  const from = ids.indexOf(columnId)
  const to = from + offset
  if (from < 0 || to < 0 || to >= ids.length || from === to) return null
  return { columnOrderIds: ids.toSpliced(from, 1).toSpliced(to, 0, columnId) }
}

// Reorder the current objects by ID so a drag preview cannot replace newer card or column data.
export function applyBoardOrder(board, order) {
  if ('columnOrderIds' in order) {
    const columns = inExactOrder(board.columns, order.columnOrderIds)
    return columns && { ...board, columns, columnOrderIds: order.columnOrderIds }
  }

  if (!('nextColumnId' in order)) {
    const column = board.columns.find(({ _id }) => _id === order.columnId)
    if (!column) return null
    const cards = inExactOrder(realCards(column.cards), order.cardOrderIds)
    return (
      cards && {
        ...board,
        columns: board.columns.map((item) => (item === column ? withCards(column, cards) : item)),
      }
    )
  }

  const source = board.columns.find(({ _id }) => _id === order.prevColumnId)
  const target = board.columns.find(({ _id }) => _id === order.nextColumnId)
  if (!source || !target || source === target) return null
  const sourceCards = realCards(source.cards)
  const moved = sourceCards.find(({ _id }) => _id === order.currentCardId)
  if (!moved) return null

  const previous = inExactOrder(
    sourceCards.filter((card) => card !== moved),
    order.prevCardOrderIds,
  )
  const next = inExactOrder(
    [...realCards(target.cards), { ...moved, columnId: target._id }],
    order.nextCardOrderIds,
  )
  if (!previous || !next) return null

  return {
    ...board,
    columns: board.columns.map((column) => {
      if (column === source) return withCards(source, previous)
      if (column === target) return withCards(target, next)
      return column
    }),
  }
}
