import { expect, test } from 'vitest'
import { boardPagination } from '~/utils/boardPagination'

test('pagination uses the accepted page size and preserves filters and other query parameters', () => {
  const pagination = boardPagination(
    '?q%5Btitle%5D=Team+%26+Ops&itemsPerPage=05&page=02&source=nav',
    11,
  )
  expect(pagination.page).toBe(2)
  expect(pagination.count).toBe(3)
  expect(pagination.searchForPage(1)).toBe('?q%5Btitle%5D=Team+%26+Ops&itemsPerPage=05&source=nav')
  expect(new URLSearchParams(pagination.searchForPage(3)).get('page')).toBe('3')
  expect(new URLSearchParams(pagination.searchForPage(3)).get('q[title]')).toBe('Team & Ops')
  expect(boardPagination('', 13).count).toBe(2)
  expect(boardPagination('', 13).searchForPage(1)).toBe('')
})
