import { expect, test } from 'vitest'
import { applyBoardOrder, cardMoveOrder, columnMoveOrder } from '~/redux/activeBoard/boardOrder'

const columns = [
  {
    _id: 'source',
    cards: [
      { _id: 'first', columnId: 'source' },
      { _id: 'second', columnId: 'source' },
    ],
  },
  { _id: 'empty', cards: [{ _id: 'placeholder', FE_PlaceholderCard: true }] },
]

test('a column arrow action preserves the board ordering contract and respects its boundaries', () => {
  expect(columnMoveOrder(columns, 'source', -1)).toBeNull()
  expect(columnMoveOrder(columns, 'empty', 1)).toBeNull()
  const order = columnMoveOrder(columns, 'source', 1)
  expect(order).toEqual({ columnOrderIds: ['empty', 'source'] })
  expect(applyBoardOrder({ columns }, order).columns).toEqual(columns.toReversed())
})

test('the card position picker uses the same order shapes for sorting and moving into an empty column', () => {
  const card = columns[0].cards[0]
  expect(cardMoveOrder(columns, card, 'source', 0)).toBeNull()
  expect(cardMoveOrder(columns, card, 'source', 1)).toEqual({
    columnId: 'source',
    cardOrderIds: ['second', 'first'],
  })
  const order = cardMoveOrder(columns, card, 'empty', 0)
  expect(order).toEqual({
    currentCardId: 'first',
    prevColumnId: 'source',
    prevCardOrderIds: ['second'],
    nextColumnId: 'empty',
    nextCardOrderIds: ['first'],
  })
  expect(applyBoardOrder({ columns }, order).columns[1].cards).toEqual([
    { _id: 'first', columnId: 'empty' },
  ])
  expect(cardMoveOrder(columns, card, 'empty', 1)).toBeNull()
})
