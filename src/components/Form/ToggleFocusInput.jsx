import { React, useState, useEffect } from 'react'
import TextField from '@mui/material/TextField'

/**
 * Component input cho phép chỉnh sửa trực tiếp khi click/focus và tự động lưu khi blur
 * @param {string} value - Giá trị tiêu đề ban đầu truyền từ component cha
 * @param {Function} onChangedValue - Callback trả về giá trị mới sau khi chỉnh sửa hợp lệ
 * @param {string} inputFontSize - Kích thước chữ tùy chỉnh (mặc định 16px)
 * @param {object} props - Các prop mở rộng của MUI TextField (ví dụ: data-no-dnd, sx, fullWidth...)
 */
function ToggleFocusInput({ value, onChangedValue, inputFontSize = '16px', ...props }) {
  const [inputValue, setInputValue] = useState(value)

  // Đồng bộ lại state nội bộ nếu prop `value` từ bên ngoài (Redux/API) thay đổi
  useEffect(() => {setInputValue(value)}, [value])

  // Xử lý kiểm tra và gọi callback lưu dữ liệu khi người dùng rời khỏi ô input (onBlur)
  const triggerBlur = () => {
    const trimmedValue = inputValue.trim()

    // 1. Nếu người dùng xóa trắng toàn bộ chữ -> khôi phục lại giá trị cũ và không gọi API
    if (!trimmedValue) {
      setInputValue(value)
      return
    }

    // 2. Nếu nội dung không thay đổi so với ban đầu -> chỉ chuẩn hóa lại khoảng trắng thừa
    if (trimmedValue === value) return

    // 3. Có thay đổi hợp lệ -> cập nhật UI và báo cho component cha gọi API lưu DB
    setInputValue(trimmedValue)
    onChangedValue(trimmedValue)
  }

  // Hỗ trợ phím tắt Enter để lưu và Escape để hủy chỉnh sửa
  const handleKeyDown = (e) => {
    if (e.key === 'Enter') {
      e.preventDefault()
      e.target.blur() // Kích hoạt sự kiện onBlur để chạy hàm triggerBlur ở trên
    } else if (e.key === 'Escape') {
      setInputValue(value) // Hoàn tác về giá trị ban đầu
      e.target.blur()
    }
  }

  return (
    <TextField
      id="toggle-focus-input-controlled"
      fullWidth
      variant="outlined"
      size="small"
      value={inputValue}
      onChange={(e) => setInputValue(e.target.value)}
      onBlur={triggerBlur}
      onKeyDown={handleKeyDown}
      {...props}
      sx={{
        '& label': {},
        '& input': {
          fontSize: inputFontSize,
          fontWeight: 'bold',
          color: 'inherit', // Kế thừa màu chữ của vùng chứa (ví dụ chữ trắng trên BoardBar)
          px: '6px',
          overflow: 'hidden',
          whiteSpace: 'nowrap',
          textOverflow: 'ellipsis'
        },
        '& .MuiOutlinedInput-root': {
          backgroundColor: 'transparent',
          // Ghi đè rule borderWidth trong theme.js để ẩn viền khi chưa focus
          '& fieldset': {
            borderColor: 'transparent',
            transition: 'border-color 0.2s ease'
          },
          '&:hover fieldset': {
            borderColor: 'transparent'
          }
        },
        '& .MuiOutlinedInput-root.Mui-focused': {
          // Khi focus: chuyển nền sang background.paper và chữ về text.primary để luôn rõ nét ở cả Light/Dark Mode
          backgroundColor: 'background.paper',
          '& input': {
            color: 'text.primary'
          },
          '& fieldset': {
            borderColor: (theme) => `${theme.palette.primary.main}`
          }
        },
        ...props.sx
      }}
    />
  )
}

export default ToggleFocusInput