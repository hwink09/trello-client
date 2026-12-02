import { useEffect, useMemo } from 'react'
import debounce from 'lodash/debounce.js'

export const useDebounceFn = (callback, delay = 500) => {
  const debounced = useMemo(() => debounce(callback, delay), [callback, delay])
  // Cancel queued work when the callback changes or the component unmounts.
  useEffect(() => () => debounced.cancel(), [debounced])
  return debounced
}
