import { expect, test } from 'vitest'
import { clearBoardSearch } from '~/utils/boardPagination'

test('clearing an empty board search resets the page and preserves the requested page size', () => {
  expect(clearBoardSearch('?q%5Btitle%5D=missing&itemsPerPage=5&page=4')).toBe('?itemsPerPage=5')
  expect(clearBoardSearch('?q%5Btitle%5D=missing')).toBe('')
})
