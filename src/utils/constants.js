export const API_ROOT = import.meta.env.VITE_API_URL.trim().replace(/\/+$/, '')

export const DEFAULT_PAGE = 1
export const DEFAULT_ITEMS_PER_PAGE = 12

export const CARD_MEMBERS_ACTION = {
  ADD: 'ADD',
  REMOVE: 'REMOVE',
}
