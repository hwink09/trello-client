import { useCallback, useEffect, useRef, useState } from 'react'
import TextField from '@mui/material/TextField'
import Autocomplete from '@mui/material/Autocomplete'
import CircularProgress from '@mui/material/CircularProgress'
import InputAdornment from '@mui/material/InputAdornment'
import SearchIcon from '@mui/icons-material/Search'
import { fetchBoardsAPI } from '~/apis'
import { createSearchParams, useNavigate } from 'react-router-dom'
import { useDebounceFn } from '~/customHooks/useDebounceFn'

/**
 * Hướng dẫn & ví dụ cái Autocomplele của MUI ở đây:
 * https://mui.com/material-ui/react-autocomplete/#asynchronous-requests
 */
function AutoCompleteSearchBoard() {
  const navigate = useNavigate()

  // State xử lý hiển thị kết quả fetch về từ API
  const [open, setOpen] = useState(false)
  // State lưu trữ danh sách board fetch về được
  const [boards, setBoards] = useState(null)
  // Sẽ hiện loading khi bắt đầu gọi api fetch boards
  const [loading, setLoading] = useState(false)
  const requestRef = useRef(null)

  const searchBoards = useCallback(async (value) => {
    const request = new AbortController()
    requestRef.current = request
    const searchPath = `?${createSearchParams({ 'q[title]': value })}`
    setLoading(true)
    try {
      const result = await fetchBoardsAPI(searchPath, { signal: request.signal })
      if (!request.signal.aborted) setBoards(result.boards ?? [])
    } catch {
      // Axios already reports request errors.
    } finally {
      if (!request.signal.aborted) setLoading(false)
    }
  }, [])
  const debouncedSearch = useDebounceFn(searchBoards, 1000)

  useEffect(() => () => requestRef.current?.abort(), [])

  const cancelSearch = () => {
    debouncedSearch.cancel()
    requestRef.current?.abort()
    setLoading(false)
  }

  const handleInputChange = (_event, value, reason) => {
    if (reason === 'input' || reason === 'clear') {
      cancelSearch()
      if (value) debouncedSearch(value)
      else setBoards(null)
    }
  }

  const handleClose = () => {
    cancelSearch()
    setOpen(false)
    setBoards(null)
  }

  const handleSelectedBoard = (_event, board) => {
    if (board) navigate(`/boards/${board._id}`)
  }

  return (
    <Autocomplete
      sx={{ width: 220 }}
      id="asynchronous-search-board"
      // Cái text này hiện ra khi boards là null hoặc sau khi đã fetch boards nhưng rỗng - không có kết quả
      noOptionsText={!boards ? 'Type to search board...' : 'No board found!'}

      // Cụm này để handle việc đóng mở phần kết quả tìm kiếm
      open={open}
      onOpen={() => setOpen(true)}
      onClose={handleClose}

      getOptionKey={(board) => board._id}
      // getOptionLabel: để thằng Autocomplete nó lấy title của board và hiển thị ra
      getOptionLabel={(board) => board.title}

      // Options của Autocomplete nó cần đầu vào là 1 Array, mà boards của chúng ta ban đầu cần cho null để làm cái noOptionsText ở trên nên đoạn này cần thêm cái || [] vào
      options={boards || []}

      // Fix một cái warning của MUI, vì Autocomplete mặc định khi chúng ta chọn giá trị nó sẽ xảy ra sự so sánh object bên dưới, và mặc dù có 2 json objects trông như nhau trong JavaScript nhưng khi compare sẽ ra false. Vậy nên cần compare chuẩn với value dạng Primitive, ví dụ ở đây là dùng String _id thay vì compare toàn bộ cả cái json object board.
      // Link chi tiết: https://stackoverflow.com/a/65347275/8324172
      isOptionEqualToValue={(option, value) => option._id === value._id}

      // Loading thì đơn giản rồi nhé
      loading={loading}

      onInputChange={handleInputChange}

      // onChange của cả cái Autocomplete sẽ chạy khi chúng ta select một cái kết quả (ở đây là board)
      onChange={handleSelectedBoard}

      // Render ra cái thẻ input để nhập nội dung tìm kiếm
      renderInput={(params) => (
        <TextField
          {...params}
          label="Type to search..."
          size="small"
          slotProps={{
            ...params.slotProps,
            input: {
              ...params.slotProps.input,
              startAdornment: (
                <InputAdornment position="start">
                  <SearchIcon sx={{ color: 'white' }} />
                </InputAdornment>
              ),
              endAdornment: (
                <>
                  {loading ? <CircularProgress sx={{ color: 'white' }} size={20} /> : null}
                  {params.slotProps.input.endAdornment}
                </>
              ),
            },
          }}
          sx={{
            '& label': { color: 'white' },
            '& input': { color: 'white' },
            '& label.Mui-focused': { color: 'white' },
            '& .MuiOutlinedInput-root': {
              '& fieldset': { borderColor: 'white' },
              '&:hover fieldset': { borderColor: 'white' },
              '&.Mui-focused fieldset': { borderColor: 'white' },
            },
            '.MuiSvgIcon-root': { color: 'white' },
          }}
        />
      )}
    />
  )
}

export default AutoCompleteSearchBoard

// Ghi chú từ trước Phase 04 về phiên bản cũ.
// Xử lý việc nhận data nhập vào từ input sau đó gọi API để lấy kết quả về (cần cho vào useDebounceFn như bên dưới)

// Dùng createSearchParams của react-router-dom để tạo một cái searchPath chuẩn với q[title] để gọi lên API

// TODO: Gọi API với searchPath và searchValue

// Gọi API...

// Bọc hàm handleInputSearchChange vào useDebounceFn để tránh việc spam gọi API khi gõ chữ

// Khi chúng ta select chọn một cái board cụ thể thì sẽ điều hướng tới board đó luôn

// Phải kiểm tra nếu tồn tại một cái board cụ thể được select thì mới gọi điều hướng - navigate
// TODO: Implement navigation logic

// onInputChange sẽ chạy khi gõ nội dung vào thẻ input, cần làm debounce để tránh việc bị spam gọi API
