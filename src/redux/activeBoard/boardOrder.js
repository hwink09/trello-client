import { generatePlaceholderCard } from '~/utils/formatters'

function inExactOrder(items, ids) {
  if (items.length !== ids.length || new Set(ids).size !== ids.length) return null
  const byId = new Map(items.map((item) => [item._id, item]))
  const ordered = ids.map((id) => byId.get(id))
  return ordered.every(Boolean) ? ordered : null
}

const realCards = (column) => column.cards.filter((card) => !card.FE_PlaceholderCard)

function withCards(column, cards) {
  const visibleCards = cards.length ? cards : [generatePlaceholderCard(column)]
  return { ...column, cards: visibleCards, cardOrderIds: visibleCards.map(({ _id }) => _id) }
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
    const cards = inExactOrder(realCards(column), order.cardOrderIds)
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
  const sourceCards = realCards(source)
  const moved = sourceCards.find(({ _id }) => _id === order.currentCardId)
  if (!moved) return null

  const previous = inExactOrder(
    sourceCards.filter((card) => card !== moved),
    order.prevCardOrderIds,
  )
  const next = inExactOrder(
    [...realCards(target), { ...moved, columnId: target._id }],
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
