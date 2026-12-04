import React from 'react'
import { useState, useEffect } from 'react'
import { useColorScheme } from '@mui/material/styles'
import MDEditor from '@uiw/react-md-editor'
import rehypeSanitize from 'rehype-sanitize'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import EditNoteIcon from '@mui/icons-material/EditNote'

/**
 * Component hiển thị và chỉnh sửa mô tả Card bằng cú pháp Markdown
 * @param {string} cardDescriptionProp - Nội dung mô tả hiện tại của Card
 * @param {Function} handleUpdateCardDescription - Callback gọi API lưu mô tả mới
 * @param {boolean} markdownEditMode - Trạng thái đang bật khung soạn thảo hay đang xem
 * @param {Function} setMarkdownEditMode - Hàm đổi trạng thái chỉnh sửa
 */
function CardDescriptionMdEditor({
  cardDescriptionProp,
  handleUpdateCardDescription,
  markdownEditMode,
  setMarkdownEditMode
}) {
  // Lấy chế độ màu hiện tại từ MUI theme (light hoặc dark) để đồng bộ với MDEditor
  const { mode } = useColorScheme()

  // State lưu nội dung đang gõ trong trình soạn thảo
  const [cardDescription, setCardDescription] = useState(cardDescriptionProp)

  // Đồng bộ lại state nội bộ nếu dữ liệu từ Redux thay đổi
  useEffect(() => {
    setCardDescription(cardDescriptionProp)
  }, [cardDescriptionProp])

  // Lưu nội dung Markdown mới và thoát chế độ chỉnh sửa
  const updateCardDescription = () => {
    setMarkdownEditMode(false)
    if (cardDescription !== cardDescriptionProp) handleUpdateCardDescription(cardDescription)
  }

  // Hủy chỉnh sửa và khôi phục lại nội dung cũ
  const cancelEditDescription = () => {
    setCardDescription(cardDescriptionProp)
    setMarkdownEditMode(false)
  }

  return (
    <Box sx={{ mt: -3 }}>
      {markdownEditMode ? (
        <Box sx={{ mt: 4, display: 'flex', flexDirection: 'column', gap: 1.5 }}>
          <Box data-color-mode={mode}>
            <MDEditor
              value={cardDescription}
              onChange={setCardDescription}
              previewOptions={{ rehypePlugins: [[rehypeSanitize]] }}
              height={320}
              preview="edit"
            />
          </Box>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, alignSelf: 'flex-end' }}>
            <Button
              onClick={cancelEditDescription}
              type="button"
              variant="text"
              color="inherit"
              size="small"
            >
              Cancel
            </Button>
            <Button
              className="interceptor-loading"
              onClick={updateCardDescription}
              type="button"
              variant="contained"
              size="small"
              color="primary"
              disableElevation
            >
              Save
            </Button>
          </Box>
        </Box>
      ) : (
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5 }}>
          <Button
            sx={{ alignSelf: 'flex-end' }}
            onClick={() => setMarkdownEditMode(true)}
            type="button"
            variant="outlined"
            color="primary"
            size="small"
            startIcon={<EditNoteIcon />}
          >
            Edit
          </Button>
          <Box sx={{ borderRadius: '8px', border: '1px solid', borderColor: 'divider', p: '0 6px' }}>
            <Box
              data-color-mode={mode}
              sx={{
                maxHeight: '480px',
                overflowY: 'auto',
                '&::-webkit-scrollbar-thumb': {
                  backgroundColor: 'divider',
                  borderRadius: '4px'
                },
                '&::-webkit-scrollbar-track': { m: 1 }
              }}
            >
              <MDEditor.Markdown
                source={cardDescription || 'Add a more detailed description...'}
                style={{
                  whiteSpace: 'pre-wrap',
                  padding: '14px 10px',
                  minHeight: '80px',
                  backgroundColor: 'transparent',
                  color: cardDescription ? 'inherit' : '#8c9ba5'
                }}
              />
            </Box>
          </Box>
        </Box>
      )}
    </Box>
  )
}

export default CardDescriptionMdEditor