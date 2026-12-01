import React from 'react'
import Box from '@mui/material/Box'
import Typography from '@mui/material/Typography'
import Avatar from '@mui/material/Avatar'
import TextField from '@mui/material/TextField'
import Tooltip from '@mui/material/Tooltip'
import { useSelector } from 'react-redux'
import { selectCurrentUser } from '~/redux/user/userSlice'

// Hàm định dạng mốc thời gian bình luận gọn nhẹ (không cần cài thêm thư viện ngoài)
const formatCommentTime = (timestamp) => {
  if (!timestamp) return ''
  return new Date(timestamp).toLocaleString('en-US', {
    dateStyle: 'medium',
    timeStyle: 'short'
  })
}

/**
 * Component hiển thị ô nhập bình luận và danh sách lịch sử bình luận của Card
 * @param {Array} cardComments - Mảng các bình luận của Card (mới nhất nằm đầu mảng)
 * @param {Function} onAddCardComment - Callback gọi API thêm bình luận mới
 */
function CardActivitySection({ cardComments = [], onAddCardComment }) {
  const currentUser = useSelector(selectCurrentUser)

  // Nhấn Enter để gửi bình luận (Shift + Enter để xuống dòng)
  const handleAddCardComment = (event) => {
    if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault()
      if (!event.target?.value?.trim()) return

      const commentToAdd = {
        userAvatar: currentUser?.avatar,
        userDisplayName: currentUser?.displayName,
        content: event.target.value.trim()
      }

      onAddCardComment(commentToAdd).then(() => {event.target.value = ''})
    }
  }

  return (
    <Box sx={{ mt: 1 }}>
      {/* Ô nhập bình luận mới của user đang đăng nhập */}
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 2.5 }}>
        <Avatar
          sx={{ width: 36, height: 36, cursor: 'pointer' }}
          alt={currentUser?.displayName}
          src={currentUser?.avatar}
        />
        <TextField
          fullWidth
          placeholder="Write a comment... (Press Enter to send)"
          type="text"
          variant="outlined"
          multiline
          onKeyDown={handleAddCardComment}
          sx={{
            '& .MuiOutlinedInput-root': {
              bgcolor: 'background.default',
              borderRadius: '8px'
            }
          }}
        />
      </Box>

      {/* Hiển thị thông báo nếu Card chưa có bình luận nào */}
      {cardComments.length === 0 && (
        <Typography
          sx={{
            pl: '48px',
            fontSize: '14px',
            fontWeight: 500,
            color: 'text.secondary'
          }}
        >
          No activity found!
        </Typography>
      )}

      {/* Danh sách các bình luận của Card */}
      {cardComments.map((comment, index) => (
        <Box
          sx={{ display: 'flex', gap: 1.5, width: '100%', mb: 2 }}
          key={comment?._id || `${comment?.commentedAt}-${index}`}
        >
          <Tooltip title={comment?.userDisplayName}>
            <Avatar
              sx={{ width: 36, height: 36, cursor: 'pointer' }}
              alt={comment?.userDisplayName}
              src={comment?.userAvatar}
            />
          </Tooltip>

          <Box sx={{ width: 'inherit' }}>
            <Box sx={{ display: 'flex', alignItems: 'baseline', gap: 1, mb: 0.5 }}>
              <Typography variant="span" sx={{ fontWeight: 700, fontSize: '14px' }}>
                {comment?.userDisplayName}
              </Typography>
              <Typography variant="span" sx={{ fontSize: '12px', color: 'text.secondary' }}>
                {formatCommentTime(comment?.commentedAt)}
              </Typography>
            </Box>

            <Box
              sx={{
                display: 'block',
                bgcolor: 'background.default',
                color: 'text.primary',
                p: '10px 14px',
                borderRadius: '8px',
                border: '1px solid',
                borderColor: 'divider',
                wordBreak: 'break-word',
                whiteSpace: 'pre-wrap',
                fontSize: '14px'
              }}
            >
              {comment?.content}
            </Box>
          </Box>
        </Box>
      ))}
    </Box>
  )
}

export default CardActivitySection