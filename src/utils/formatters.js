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

// Ghi chú từ trước Phase 04 về phiên bản cũ.
/**  Xử lí bug thư viện dnd-kit khi column là rỗng:
 * Phía FE sẽ tạo ra một card đặc biệt: Placeholder Card, không liên quan tới BE
 * Card này sẽ được ẩn ở giao diện UI người dùng
 * Cấu trúc Id của cái card này để Unique rất đơn giản, không cần phải làm random phức tạp
 * 'columnId-placeholder-card' (mỗi column sẽ có một card placeholder riêng)
 * Quan trọng khi tạo phải đầy đủ (_id, boardId, columnId, FE_PlaceholderCard)
 *** Kỹ hơn nữa về cách tạo chuẩn ở bước nào thì ở phần tích hợp API BE vào dự án
 */

// Kỹ thuật dùng css pointer-event để chặn user spam click tại bất kỳ chỗ nào có hành động click gọi api
// Đây là một kỹ thuật rất hay tận dụng Axios Interceptors và CSS Pointer-events để chỉ phải viết code xử lý một lần cho toàn bộ dự án
// Cách sử dụng: Với tất cả các link hoặc button mà có hành động gọi api thì thêm class "interceptor-loading" cho nó là xong.

// DOM lấy ra toàn bộ phần tử trên page hiện tại có className là 'interceptor-loading'

// Nếu đang trong thời gian chờ gọi API (calling === true) thì sẽ làm mờ phần tử và chặn click bằng css pointer-events

// Ngược lại thì trả về như ban đầu, không làm gì cả
