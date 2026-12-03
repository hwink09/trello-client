import { configureStore } from '@reduxjs/toolkit'
import { afterEach, expect, test, vi } from 'vitest'
import {
  activeBoardReducer,
  enterBoard,
  fetchBoardDetailsAPI,
  leaveBoard,
  removeCardFromBoard,
  persistBoardOrder,
  selectSavingOrder,
  updateCardInBoard,
} from '~/redux/activeBoard/activeBoardSlice'
import {
  activeCardReducer,
  openActiveCard,
  selectCurrentActiveCard,
} from '~/redux/activeCard/activeCardSlice'
import { updateCardDetailsAPI } from '~/apis'
import axios from '~/utils/authorizeAxios'

const defaultAdapter = axios.defaults.adapter
afterEach(() => {
  axios.defaults.adapter = defaultAdapter
})

function fixture(boardId) {
  const card = { _id: `${boardId}-card`, boardId, columnId: `${boardId}-left`, title: 'Original' }
  return {
    _id: boardId,
    columnOrderIds: [`${boardId}-left`, `${boardId}-right`],
    columns: [
      { _id: `${boardId}-left`, boardId, cards: [card], cardOrderIds: [card._id] },
      { _id: `${boardId}-right`, boardId, cards: [], cardOrderIds: [] },
    ],
  }
}

function setup() {
  const store = configureStore({
    reducer: { activeBoard: activeBoardReducer, activeCard: activeCardReducer },
  })
  const requests = []
  axios.defaults.adapter = (config) =>
    new Promise((resolve, reject) => {
      requests.push({
        config,
        succeed: (data) => resolve({ data, config }),
        fail: () => reject(Object.assign(new Error('Fixture save failed'), { config })),
      })
    })
  const request = async (index) => {
    await vi.waitFor(() => expect(requests.length).toBeGreaterThan(index))
    return requests[index]
  }
  const open = async (boardId, index) => {
    const load = store.dispatch(enterBoard(boardId))
    const board = fixture(boardId)
    const pending = await request(index)
    pending.succeed(board)
    await load
    return board
  }
  return {
    ...store,
    request,
    requests,
    open,
    board: () => store.getState().activeBoard.currentActiveBoard,
    saving: (boardId) => selectSavingOrder(store.getState(), boardId),
  }
}

const move = (boardId) => ({
  currentCardId: `${boardId}-card`,
  prevColumnId: `${boardId}-left`,
  prevCardOrderIds: [],
  nextColumnId: `${boardId}-right`,
  nextCardOrderIds: [`${boardId}-card`],
})

test('overlapping order requests lock only their own board and old failures cannot reload another board', async () => {
  const app = setup()
  await app.open('a', 0)
  const first = app.dispatch(persistBoardOrder('a', move('a')))
  const firstRequest = await app.request(1)
  expect(JSON.parse(firstRequest.config.data)).toEqual(move('a'))
  expect(
    app.dispatch(persistBoardOrder('a', { columnOrderIds: ['a-right', 'a-left'] })),
  ).toBeUndefined()
  app.dispatch(leaveBoard('a'))
  await app.open('b', 2)
  expect(app.saving('b')).toBe(false)

  const second = app.dispatch(persistBoardOrder('b', { columnOrderIds: ['b-right', 'b-left'] }))
  const secondRequest = await app.request(3)
  firstRequest.fail()
  await first
  expect(app.saving('a')).toBe(false)
  expect(app.saving('b')).toBe(true)
  expect(app.board().columns.map(({ _id }) => _id)).toEqual(['b-right', 'b-left'])
  expect(app.requests).toHaveLength(4)
  secondRequest.succeed({})
  await second
  expect(app.saving('b')).toBe(false)
})

test('returning to the same board waits for its pending write before requesting a fresh snapshot', async () => {
  const app = setup()
  const original = await app.open('a', 0)
  const save = app.dispatch(persistBoardOrder('a', move('a')))
  const saving = await app.request(1)
  app.dispatch(leaveBoard('a'))
  expect(app.dispatch(enterBoard('a'))).toBeUndefined()
  expect(app.board()).toBeNull()
  expect(app.requests).toHaveLength(2)
  saving.succeed({})
  const reload = await app.request(2)
  expect(reload.config.url).toBe('/v1/boards/a')
  const moved = { ...original.columns[0].cards[0], columnId: 'a-right' }
  reload.succeed({
    ...original,
    columns: [
      { ...original.columns[0], cards: [], cardOrderIds: [] },
      { ...original.columns[1], cards: [moved], cardOrderIds: [moved._id] },
    ],
  })
  await save
  expect(app.board().columns[1].cards).toEqual([moved])
  expect(app.saving('a')).toBe(false)
})

test('a stale detail response updates a moved card by ID and survives a failed move and delayed rollback', async () => {
  const app = setup()
  const original = await app.open('a', 0)
  const card = original.columns[0].cards[0]
  app.dispatch(openActiveCard(card))
  const edit = updateCardDetailsAPI(card._id, { title: 'Saved title' }).then((data) =>
    app.dispatch(updateCardInBoard(data)),
  )
  const editRequest = await app.request(1)
  const save = app.dispatch(persistBoardOrder('a', move('a')))
  const orderRequest = await app.request(2)
  expect(selectCurrentActiveCard(app.getState()).columnId).toBe('a-right')
  orderRequest.fail()
  const recovery = await app.request(3)
  expect(app.saving('a')).toBe(true)
  editRequest.succeed({ ...card, title: 'Saved title' })
  await edit
  expect(selectCurrentActiveCard(app.getState())).toMatchObject({
    columnId: 'a-right',
    title: 'Saved title',
  })
  recovery.succeed(original)
  await save

  expect(app.saving('a')).toBe(false)
  expect(selectCurrentActiveCard(app.getState())).toMatchObject({
    columnId: 'a-left',
    title: 'Saved title',
  })
  expect(app.board().columns[1].cards[0].FE_PlaceholderCard).toBe(true)
  app.dispatch(removeCardFromBoard({ boardId: card.boardId, cardId: card._id }))
  app.dispatch(updateCardInBoard({ ...card, title: 'Late edit' }))
  expect(selectCurrentActiveCard(app.getState())).toBeNull()
})

test('same-column ordering sends only real IDs and blocks a second drag during the recovery read', async () => {
  const app = setup()
  const load = app.dispatch(enterBoard('a'))
  const board = fixture('a')
  const column = board.columns[0]
  const second = { ...column.cards[0], _id: 'second' }
  column.cards.push(second)
  column.cardOrderIds.push(second._id)
  const initial = await app.request(0)
  initial.succeed(board)
  await load

  const order = { columnId: 'a-left', cardOrderIds: ['second', 'a-card'] }
  const saving = app.dispatch(persistBoardOrder('a', order))
  const write = await app.request(1)
  expect(write.config.url).toBe('/v1/columns/a-left')
  expect(JSON.parse(write.config.data)).toEqual({ cardOrderIds: order.cardOrderIds })
  expect(app.board().columns[0].cards.map(({ _id }) => _id)).toEqual(order.cardOrderIds)

  write.fail()
  const recovery = await app.request(2)
  expect(app.dispatch(persistBoardOrder('a', move('a')))).toBeUndefined()
  recovery.fail()
  await saving
  expect(app.getState().activeBoard.failedBoardId).toBe('a')
  expect(app.board()).toBeNull()
  expect(app.dispatch(persistBoardOrder('a', order))).toBeUndefined()

  const retry = app.dispatch(fetchBoardDetailsAPI('a'))
  const persisted = await app.request(3)
  persisted.succeed(board)
  await retry
  expect(app.getState().activeBoard.failedBoardId).toBeNull()
  expect(app.board().columns[0].cardOrderIds).toEqual(['a-card', 'second'])
})

test('a stale board read and old-board card action are ignored after navigation', async () => {
  const app = setup()
  const loadingA = app.dispatch(enterBoard('a'))
  const stale = await app.request(0)
  app.dispatch(leaveBoard('a'))
  const board = await app.open('b', 1)

  stale.succeed(fixture('a'))
  await loadingA
  app.dispatch(
    updateCardInBoard({ _id: board.columns[0].cards[0]._id, boardId: 'a', title: 'Stale' }),
  )
  expect(app.board()._id).toBe('b')
  expect(app.board().columns[0].cards[0].title).toBe('Original')
})
