export const API_ROOT = import.meta.env.DEV
  ? 'http://localhost:8017'
  : 'https://hwink-trello-server.onrender.com'

export const DEFAULT_PAGE = 1
export const DEFAULT_ITEMS_PER_PAGE = 12

export const CARD_MEMBERS_ACTION = {
  ADD: 'ADD',
  REMOVE: 'REMOVE'
}
