// Items missing from the order list retain their relative order before the listed items.
export const mapOrder = (items, order, key) => {
  const positions = new Map()
  order.forEach((id, index) => {
    if (!positions.has(id)) positions.set(id, index)
  })
  return items.toSorted((a, b) => (positions.get(a[key]) ?? -1) - (positions.get(b[key]) ?? -1))
}
