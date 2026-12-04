import { DEFAULT_ITEMS_PER_PAGE, DEFAULT_PAGE } from '~/utils/constants'

export function boardPagination(search, totalBoards) {
  const params = new URLSearchParams(search)
  // The API has already accepted the query before the list renders.
  const page = Number(params.get('page')) || DEFAULT_PAGE
  const pageSize = Number(params.get('itemsPerPage')) || DEFAULT_ITEMS_PER_PAGE

  return {
    page,
    count: Math.ceil(totalBoards / pageSize),
    searchForPage(nextPage) {
      const next = new URLSearchParams(params)
      if (nextPage === DEFAULT_PAGE) next.delete('page')
      else if (nextPage != null) next.set('page', String(nextPage))
      const query = next.toString()
      return query ? `?${query}` : ''
    },
  }
}

export function clearBoardSearch(search) {
  const params = new URLSearchParams(search)
  params.delete('q[title]')
  params.delete('page')
  const query = params.toString()
  return query ? `?${query}` : ''
}
