import { useState } from 'react'
import TextField from '@mui/material/TextField'

// Một Trick xử lý css khá hay trong việc làm UI UX khi cần ẩn hiện một cái input: Hiểu đơn giản là thay vì phải tạo biến State để chuyển đổi qua lại giữa thẻ Input và Text thông thường thì chúng ta sẽ CSS lại cho cái thẻ Input trông như text bình thường, chỉ khi click và focus vào nó thì style lại trở về như cái input ban đầu.
// Controlled Input trong MUI: https://mui.com/material-ui/react-text-field/#uncontrolled-vs-controlled
function ToggleFocusInput({ value, onChangedValue, inputFontSize = '16px', ...props }) {
  const [draft, setDraft] = useState(null)

  const handleBlur = (event) => {
    const enteredValue = event.target.value
    const nextValue = enteredValue.trim()
    if (!nextValue || nextValue === value) {
      setDraft(null)
      return
    }

    Promise.resolve(onChangedValue(nextValue))
      .then(() => setDraft((current) => (current === enteredValue ? null : current)))
      .catch(() => {})
  }

  return (
    <TextField
      fullWidth
      variant="outlined"
      size="small"
      value={draft ?? value ?? ''}
      onChange={(event) => setDraft(event.target.value)}
      onBlur={handleBlur}
      {...props}
      // Magic here :D
      sx={{
        '& input': { fontSize: inputFontSize, fontWeight: 'bold' },
        '& .MuiOutlinedInput-root': {
          backgroundColor: 'transparent',
          '& fieldset': { borderColor: 'transparent' },
        },
        '& .MuiOutlinedInput-root:hover': {
          borderColor: 'transparent',
          '& fieldset': { borderColor: 'transparent' },
        },
        '& .MuiOutlinedInput-root.Mui-focused': {
          backgroundColor: (theme) => (theme.palette.mode === 'dark' ? '#33485D' : 'white'),
          '& fieldset': { borderColor: 'primary.main' },
        },
        '& .MuiOutlinedInput-input': {
          px: '6px',
          overflow: 'hidden',
          whiteSpace: 'nowrap',
          textOverflow: 'ellipsis',
        },
      }}
    />
  )
}

export default ToggleFocusInput

// Ghi chú từ trước Phase 04 về phiên bản cũ.
// Blur là khi chúng ta không còn Focus vào phần tử nữa thì sẽ trigger hành động ở đây.

// Support Trim cái dữ liệu State inputValue cho đẹp luôn sau khi blur ra ngoài

// Nếu giá trị không có gì thay đổi hoặc Nếu user xóa hết nội dung thì set lại giá trị gốc ban đầu theo value từ props và return luôn không làm gì thêm

// Khi giá trị có thay đổi ok thì gọi lên func ở Props cha để xử lý (gửi giá trị đã trim)
