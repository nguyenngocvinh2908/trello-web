import { React, useState, useEffect } from 'react'
import moment from 'moment'
import Box from '@mui/material/Box'
import Typography from '@mui/material/Typography'
import Avatar from '@mui/material/Avatar'
import TextField from '@mui/material/TextField'
import Tooltip from '@mui/material/Tooltip'
import Button from '@mui/material/Button'
import IconButton from '@mui/material/IconButton'
import EditIcon from '@mui/icons-material/Edit'
import DeleteIcon from '@mui/icons-material/Delete'
import { useSelector } from 'react-redux'
import { selectCurrentUser } from '~/redux/user/userSlice'
import PageLoadingSpinner from '~/components/Loading/PageLoadingSpiner'
import {
  fetchCardCommentsAPI,
  createNewCommentAPI,
  updateCommentAPI,
  deleteCommentAPI
} from '~/apis'

function CardActivitySection({ cardId, boardId, onUpdateCommentCount }) {
  const currentUser = useSelector(selectCurrentUser)

  const [comments, setComments] = useState([])
  const [isLoading, setIsLoading] = useState(Boolean(cardId))

  // State phục vụ chỉnh sửa bình luận tại chỗ
  const [editingCommentId, setEditingCommentId] = useState(null)
  const [editingContent, setEditingContent] = useState('')

  // Lấy toàn bộ bình luận của Card khi mở Modal
  useEffect(() => {
    if (!cardId) return

    let isCancelled = false

    fetchCardCommentsAPI(cardId)
      .then((res) => {
        if (isCancelled) return
        setComments(res || [])
      })
      .finally(() => {
        if (!isCancelled) setIsLoading(false)
      })

    return () => {
      isCancelled = true
    }
  }, [cardId])

  // Gửi bình luận mới khi nhấn Enter
  const handleAddCardComment = (event) => {
    if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault()
      const content = event.target?.value?.trim()
      if (!content) {
        event.target.value = ''
        return
      }

      createNewCommentAPI({ boardId, cardId, content }).then((newComment) => {
        setComments((prev) => [newComment, ...prev])
        onUpdateCommentCount?.(1)
        event.target.value = ''
      })
    }
  }

  // Lưu nội dung bình luận sau khi chỉnh sửa
  const handleSaveEditComment = (commentId) => {
    const trimmedContent = editingContent.trim()
    if (!trimmedContent) return

    updateCommentAPI(commentId, { content: trimmedContent }).then((updatedComment) => {
      setComments((prev) =>
        prev.map((c) =>
          c._id === commentId
            ? { ...c, content: updatedComment.content, updatedAt: updatedComment.updatedAt }
            : c
        )
      )
      setEditingCommentId(null)
      setEditingContent('')
    })
  }

  // Xóa bình luận chính chủ
  const handleDeleteComment = (commentId) => {
    deleteCommentAPI(commentId).then(() => {
      setComments((prev) => prev.filter((c) => c._id !== commentId))
      onUpdateCommentCount?.(-1)
    })
  }

  return (
    <Box sx={{ mt: 1 }}>
      {/* Ô nhập bình luận mới */}
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 2.5 }}>
        <Avatar
          sx={{ width: 36, height: 36 }}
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

      {/* Loading khi đang tải danh sách bình luận */}
      {isLoading && (
        <PageLoadingSpinner
          caption="Loading comments..."
          sx={{
            width: '100%',
            height: 'auto',
            py: 2,
            '& .MuiCircularProgress-root': {
              width: '24px !important',
              height: '24px !important'
            }
          }}
        />
      )}

      {/* Hiển thị thông báo khi chưa có bình luận */}
      {!isLoading && comments.length === 0 && (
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

      {/* Box bọc toàn bộ danh sách bình luận có thanh cuộn riêng */}
      {!isLoading && comments.length > 0 && (
        <Box sx={{ p: '0px 10px ' }}>
          <Box
            sx={{
              maxHeight: '320px',
              overflowY: 'auto',
              pr: 1,
              '&::-webkit-scrollbar': { width: '6px' },
              '&::-webkit-scrollbar-thumb': {
                backgroundColor: 'divider',
                borderRadius: '4px'
              },
              '&::-webkit-scrollbar-track': { m: 1 }
            }}
          >
            {comments.map((comment) => {
              const isOwner = comment?.userId === currentUser?._id
              const isEditing = editingCommentId === comment?._id

              return (
                <Box
                  sx={{ display: 'flex', gap: 1.5, width: '100%', mb: 2, '&:last-child': { mb: 0 } }}
                  key={comment?._id}
                >
                  <Tooltip title={comment?.user?.displayName}>
                    <Avatar
                      sx={{ width: 36, height: 36 }}
                      alt={comment?.user?.displayName}
                      src={comment?.user?.avatar}
                    />
                  </Tooltip>

                  <Box sx={{ flex: 1 }}>
                    <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 0.5 }}>
                      <Box sx={{ display: 'flex', alignItems: 'baseline', gap: 1 }}>
                        <Typography variant="span" sx={{ fontWeight: 700, fontSize: '14px' }}>
                          {comment?.user?.displayName}
                        </Typography>
                        <Typography variant="span" sx={{ fontSize: '12px', color: 'text.secondary' }}>
                          {moment(comment?.createdAt).format('llll')}
                          {comment?.updatedAt ? ' (edited)' : ''}
                        </Typography>
                      </Box>

                      {/* Nút sửa/xóa chỉ hiện với người tạo bình luận */}
                      {isOwner && !isEditing && (
                        <Box sx={{ display: 'flex', gap: 0.5 }}>
                          <IconButton
                            size="small"
                            onClick={() => {
                              setEditingCommentId(comment._id)
                              setEditingContent(comment.content)
                            }}
                            sx={{
                              '&:hover': {
                                color: 'success.main'
                              }
                            }}
                          >
                            <EditIcon fontSize="small" />
                          </IconButton>
                          <IconButton
                            size="small"
                            onClick={() => handleDeleteComment(comment._id)}
                            sx={{
                              '&:hover': {
                                color: 'error.main'
                              }
                            }}
                          >
                            <DeleteIcon fontSize="inherit" />
                          </IconButton>
                        </Box>
                      )}
                    </Box>

                    {isEditing ? (
                      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
                        <TextField
                          fullWidth
                          size="small"
                          multiline
                          value={editingContent}
                          onChange={(e) => setEditingContent(e.target.value)}
                          sx={{ bgcolor: 'background.default', borderRadius: '8px' }}
                        />
                        <Box sx={{ display: 'flex', gap: 1, justifyContent: 'flex-end' }}>
                          <Button size="small" color="inherit" onClick={() => setEditingCommentId(null)}>
                            Cancel
                          </Button>
                          <Button
                            size="small"
                            variant="contained"
                            disableElevation
                            onClick={() => handleSaveEditComment(comment._id)}
                          >
                            Save
                          </Button>
                        </Box>
                      </Box>
                    ) : (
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
                    )}
                  </Box>
                </Box>
              )
            })}
          </Box>
        </Box>
      )}
    </Box>
  )
}

export default CardActivitySection