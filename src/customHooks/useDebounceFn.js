import { useEffect, useMemo } from 'react'
import { debounce } from 'lodash'

export const useDebounceFn = (callback, delay = 500) => {
  const debounced = useMemo(() => debounce(callback, delay), [callback, delay])
  // Cancel queued work when the callback changes or the component unmounts.
  useEffect(() => () => debounced.cancel(), [debounced])
  return debounced
}

// Ghi chú từ trước Phase 04 về phiên bản cũ.
/**
 * Custom một cái hook để dùng cho việc debounce function, nhận vào 2 tham số là function và thời gian delay
 * Bài viết tham khảo tại đây:
 * https://trippingoncode.com/react-debounce-hook/
 * https://lodash.com/docs/4.17.15#debounce
 */

// Trả lỗi luôn nếu delay nhận vào không phải number

// Tương tự cũng trả lỗi luôn nếu fnToDebounce không phải là 1 function

// Bọc cái thực thi debounce từ lodash vào useMemo để tránh re-render nhiều lần, mà chỉ re-render khi fnToDebounce hoặc delay thay đổi (như bài hướng dẫn ở trên)
