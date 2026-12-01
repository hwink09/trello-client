export const capitalizeFirstLetter = (val) => {
  if (!val) return ''
  return `${val.charAt(0).toUpperCase()}${val.slice(1)}`
}

// Keep a sortable ID for empty columns without creating a card on the server.
export const generatePlaceholderCard = ({ _id, boardId }) => ({
  _id: `${_id}-placeholder-card`,
  boardId,
  columnId: _id,
  FE_PlaceholderCard: true,
})

// Loading styles apply to controls that opt in while an Axios request is pending.
export const interceptorLoadingElements = (loading) => {
  document.querySelectorAll('.interceptor-loading').forEach(({ style }) => {
    style.opacity = loading ? '0.5' : 'initial'
    style.pointerEvents = loading ? 'none' : 'initial'
  })
}
