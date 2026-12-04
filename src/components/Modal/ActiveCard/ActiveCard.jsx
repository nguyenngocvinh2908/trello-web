import { React, useState } from 'react'
import Box from '@mui/material/Box'
import Modal from '@mui/material/Modal'
import Typography from '@mui/material/Typography'
import CreditCardIcon from '@mui/icons-material/CreditCard'
import CancelIcon from '@mui/icons-material/Cancel'
import Grid from '@mui/material/Grid'
import Stack from '@mui/material/Stack'
import Divider from '@mui/material/Divider'
import PersonOutlineOutlinedIcon from '@mui/icons-material/PersonOutlineOutlined'
import LocalOfferOutlinedIcon from '@mui/icons-material/LocalOfferOutlined'
import TaskAltOutlinedIcon from '@mui/icons-material/TaskAltOutlined'
import WatchLaterOutlinedIcon from '@mui/icons-material/WatchLaterOutlined'
import AttachFileOutlinedIcon from '@mui/icons-material/AttachFileOutlined'
import ImageOutlinedIcon from '@mui/icons-material/ImageOutlined'
import AutoFixHighOutlinedIcon from '@mui/icons-material/AutoFixHighOutlined'
import AspectRatioOutlinedIcon from '@mui/icons-material/AspectRatioOutlined'
import AddToDriveOutlinedIcon from '@mui/icons-material/AddToDriveOutlined'
import AddOutlinedIcon from '@mui/icons-material/AddOutlined'
import ArrowForwardOutlinedIcon from '@mui/icons-material/ArrowForwardOutlined'
import ContentCopyOutlinedIcon from '@mui/icons-material/ContentCopyOutlined'
import AutoAwesomeOutlinedIcon from '@mui/icons-material/AutoAwesomeOutlined'
import ArchiveOutlinedIcon from '@mui/icons-material/ArchiveOutlined'
import ShareOutlinedIcon from '@mui/icons-material/ShareOutlined'
import SubjectRoundedIcon from '@mui/icons-material/SubjectRounded'
import DvrOutlinedIcon from '@mui/icons-material/DvrOutlined'
import { styled } from '@mui/material/styles'
import { useDispatch, useSelector } from 'react-redux'
import {
  clearAndHideCurrentActiveCard,
  selectCurrentActiveCard,
  updateCurrentActiveCard,
  selectIsShowModalActiveCard
} from '~/redux/activeCard/activeCardSlice'
import { updateCardInBoard } from '~/redux/activeBoard/activeBoardSlice'
// import { selectCurrentUser } from '~/redux/user/userSlice'
import { updateCardDetailsAPI } from '~/apis'
import { singleFileValidator } from '~/utils/validators'
import { toast } from 'react-toastify'
import ToggleFocusInput from '~/components/Form/ToggleFocusInput'
import CardUserGroup from './CardUserGroup'
import CardDescriptionMdEditor from './CardDescriptionMdEditor'
import CardActivitySection from './CardActivitySection'
import VisuallyHiddenInput from '~/components/Form/VisuallyHiddenInput'

// Style chung cho các nút chức năng ở cột Sidebar bên phải Modal
// Đồng bộ màu nền background.default (#f0f4f8 ở Light / #22303e ở Dark) nổi bật trên nền Modal (#ffffff / #34495e)
/**
 * Khi viết trong styled(Box)(({ theme }) => ...), việc gọi trực tiếp theme.palette.background.default
 * lại lấy giá trị tĩnh mặc định của chế độ Light (#f0f4f8) thay vì biến CSS động,
 * khiến các nút SidebarItem luôn giữ nền trắng và chữ đen kể cả khi bật Dark Mode. => Phải dùng:  (theme.vars || theme)
 */
const SidebarItem = styled(Box)(({ theme }) => ({
  display: 'flex',
  alignItems: 'center',
  gap: '8px',
  cursor: 'pointer',
  fontSize: '14px',
  fontWeight: 600,
  color: (theme.vars || theme).palette.text.primary,
  backgroundColor: (theme.vars || theme).palette.background.default,
  border: `1px solid ${(theme.vars || theme).palette.divider}`,
  padding: '10px 12px',
  borderRadius: '6px',
  transition: 'all 0.2s ease',
  '&:hover': {
    backgroundColor: `color-mix(in srgb, ${(theme.vars || theme).palette.primary.main} 12%, transparent)`,
    borderColor: (theme.vars || theme).palette.primary.main,
    color: (theme.vars || theme).palette.primary.main
  }
}))

// const CARD_MEMBER_ACTIONS = {
//   ADD: 'ADD',
//   REMOVE: 'REMOVE'
// }

function ActiveCard() {
  const dispatch = useDispatch()
  const activeCard = useSelector(selectCurrentActiveCard)
  const isShowModalActiveCard = useSelector(selectIsShowModalActiveCard)
  // const currentUser = useSelector(selectCurrentUser)

  // State kiểm soát chế độ chỉnh sửa Markdown Description
  const [markdownEditMode, setMarkdownEditMode] = useState(false)

  // Đóng Modal và xóa dữ liệu activeCard trong Redux
  const handleCloseModal = () => {
    setMarkdownEditMode(false)
    dispatch(clearAndHideCurrentActiveCard())
  }

  // Hàm dùng chung gọi API cập nhật Card và đồng bộ dữ liệu vào cả 2 slice Redux (activeCard & activeBoard)
  const callApiUpdateCard = async (updateData) => {
    const updatedCard = await updateCardDetailsAPI(activeCard._id, updateData)

    // 1. Cập nhật lại dữ liệu Card đang mở trong Modal
    dispatch(updateCurrentActiveCard(updatedCard))

    // 2. Cập nhật lại bản ghi Card tương ứng nằm trong Board hiện tại
    dispatch(updateCardInBoard(updatedCard))

    return updatedCard
  }

  // Cập nhật tiêu đề Card
  const onUpdateCardTitle = (newTitle) => { callApiUpdateCard({ title: newTitle.trim() }) }

  // Cập nhật mô tả Markdown của Card
  const onUpdateCardDescription = (newDescription) => { callApiUpdateCard({ description: newDescription })}

  // Upload ảnh bìa (Cover) cho Card
  const onUploadCardCover = (event) => {
    const fileInput = event.target
    const error = singleFileValidator(fileInput?.files[0])
    if (error) {
      toast.error(error)
      return
    }

    const reqData = new FormData()
    reqData.append('cardCover', fileInput?.files[0])

    toast.promise(
      callApiUpdateCard(reqData),
      {
        pending: 'Updating card cover...',
        success: 'Card cover updated!'
      }
    )
      .catch(() => {})
      .finally(() => { fileInput.value = ''})
  }

  // Thêm bình luận mới vào Card
  const handleUpdateCommentCount = (step) => {
    const nextCount = Math.max(0, (activeCard?.commentCount || 0) + step)
    const updatedCard = {
      ...activeCard,
      commentCount: nextCount
    }

    // Cập nhật lại số lượng trên cả Modal lẫn thẻ Card ngoài Board
    dispatch(updateCurrentActiveCard(updatedCard))
    dispatch(updateCardInBoard(updatedCard))
  }

  // Thêm hoặc gỡ thành viên tham gia Card
  // const onUpdateCardMembers = (incomingMemberInfo) => {
  //   callApiUpdateCard({ incomingMemberInfo })
  // }

  // Kiểm tra user hiện tại đã tham gia Card này chưa (để ẩn/hiện nút Join)
  // const isCurrentUserJoined = activeCard?.memberIds?.includes(currentUser?._id)

  return (
    <Modal
      disableScrollLock
      open={isShowModalActiveCard}
      onClose={handleCloseModal}
      sx={{ overflowY: 'auto' }}
    >
      <Box
        sx={{
          position: 'relative',
          width: { xs: '95%', md: 900 },
          maxWidth: 900,
          bgcolor: 'background.paper',
          color: 'text.primary',
          border: '1px solid',
          borderColor: 'divider',
          boxShadow: 24,
          borderRadius: '12px',
          outline: 0,
          padding: { xs: '20px 16px', sm: '32px 28px' },
          margin: '48px auto'
        }}
      >
        {/* Nút đóng Modal ở góc trên bên phải */}
        <Box
          sx={{
            position: 'absolute',
            top: '14px',
            right: '14px',
            cursor: 'pointer'
          }}
        >
          <CancelIcon
            color="error"
            sx={{ '&:hover': { opacity: 0.8 } }}
            onClick={handleCloseModal}
          />
        </Box>

        {/* Ảnh bìa (Cover) nếu Card đã được gắn cover */}
        {activeCard?.cover && (
          <Box sx={{ mb: 3, mt: 1 }}>
            <img
              style={{
                width: '100%',
                height: '300px',
                borderRadius: '8px',
                objectFit: 'cover'
              }}
              src={activeCard?.cover}
              alt="card-cover"
            />
          </Box>
        )}

        {/* Tiêu đề Card (cho phép click sửa trực tiếp qua ToggleFocusInput) */}
        <Box sx={{ mb: 2, mt: -0.5, pr: 4, display: 'flex', alignItems: 'center', gap: 1.5 }}>
          <CreditCardIcon color="primary" />
          <ToggleFocusInput
            inputFontSize="20px"
            value={activeCard?.title}
            onChangedValue={onUpdateCardTitle}
          />
        </Box>

        {/* Chia bố cục 2 cột bằng MUI v7 Grid: Trái 9 phần (Nội dung) - Phải 3 phần (Hành động) */}
        <Grid container spacing={3} sx={{ mb: 2 }}>
          {/* CỘT TRÁI: Thành viên, Mô tả Markdown và Lịch sử bình luận */}
          <Grid size={{ xs: 12, sm: 9 }}>
            {/* Phần 1: Danh sách thành viên tham gia Card */}
            <Box sx={{ mb: 3 }}>
              <Typography sx={{ fontWeight: 600, color: 'primary.main', mb: 1 }}>
                Members
              </Typography>
              <CardUserGroup
                cardMemberIds={activeCard?.memberIds}
                // onUpdateCardMembers={onUpdateCardMembers}
              />
            </Box>

            {/* Phần 2: Mô tả chi tiết dạng Markdown */}
            <Box sx={{ mb: 3 }}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 1 }}>
                <SubjectRoundedIcon color="primary" />
                <Typography variant="span" sx={{ fontWeight: 600, fontSize: '18px' }}>
                  Description
                </Typography>
              </Box>
              <CardDescriptionMdEditor
                cardDescriptionProp={activeCard?.description}
                handleUpdateCardDescription={onUpdateCardDescription}
                markdownEditMode={markdownEditMode}
                setMarkdownEditMode={setMarkdownEditMode}
              />
            </Box>

            {/* Phần 3: Khu vực bình luận & hoạt động */}
            <Box sx={{ mb: 2 }}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 1.5 }}>
                <DvrOutlinedIcon color="primary" />
                <Typography variant="span" sx={{ fontWeight: 600, fontSize: '18px' }}>
                  Activity
                </Typography>
              </Box>
              <CardActivitySection
                key={activeCard?._id}
                cardId={activeCard?._id}
                boardId={activeCard?.boardId}
                onUpdateCommentCount={handleUpdateCommentCount}
              />
            </Box>
          </Grid>

          {/* CỘT PHẢI: Thanh công cụ thao tác nhanh với Card */}
          <Grid size={{ xs: 12, sm: 3 }}>
            <Typography sx={{ fontWeight: 600, color: 'primary.main', mb: 1 }}>
              Add To Card
            </Typography>
            <Stack direction="column" spacing={1.25}>
              {/* Nút Join nhanh cho user đang đăng nhập nếu chưa có trong Card */}
              {/* {!isCurrentUserJoined && (
                <SidebarItem
                  onClick={() =>
                    onUpdateCardMembers({
                      userId: currentUser._id,
                      action: CARD_MEMBER_ACTIONS.ADD
                    })
                  }
                >
                  <PersonOutlineOutlinedIcon fontSize="small" />
                  Join
                </SidebarItem>
              )} */}
              <SidebarItem>
                <PersonOutlineOutlinedIcon fontSize="small" />
                  Join
              </SidebarItem>

              {/* Nút chọn ảnh Cover từ máy tính */}
              <SidebarItem component="label">
                <ImageOutlinedIcon fontSize="small" />
                Cover
                <VisuallyHiddenInput
                  type="file"
                  accept="image/*"
                  onChange={onUploadCardCover}
                />
              </SidebarItem>

              <SidebarItem>
                <AttachFileOutlinedIcon fontSize="small" />
                Attachment
              </SidebarItem>
              <SidebarItem>
                <LocalOfferOutlinedIcon fontSize="small" />
                Labels
              </SidebarItem>
              <SidebarItem>
                <TaskAltOutlinedIcon fontSize="small" />
                Checklist
              </SidebarItem>
              <SidebarItem>
                <WatchLaterOutlinedIcon fontSize="small" />
                Dates
              </SidebarItem>
              <SidebarItem>
                <AutoFixHighOutlinedIcon fontSize="small" />
                Custom Fields
              </SidebarItem>
            </Stack>

            <Divider sx={{ my: 2 }} />

            <Typography sx={{ fontWeight: 600, color: 'primary.main', mb: 1 }}>
              Power-Ups
            </Typography>
            <Stack direction="column" spacing={1.25}>
              <SidebarItem>
                <AspectRatioOutlinedIcon fontSize="small" />
                Card Size
              </SidebarItem>
              <SidebarItem>
                <AddToDriveOutlinedIcon fontSize="small" />
                Google Drive
              </SidebarItem>
              <SidebarItem>
                <AddOutlinedIcon fontSize="small" />
                Add Power-Ups
              </SidebarItem>
            </Stack>

            <Divider sx={{ my: 2 }} />

            <Typography sx={{ fontWeight: 600, color: 'primary.main', mb: 1 }}>
              Actions
            </Typography>
            <Stack direction="column" spacing={1.25}>
              <SidebarItem>
                <ArrowForwardOutlinedIcon fontSize="small" />
                Move
              </SidebarItem>
              <SidebarItem>
                <ContentCopyOutlinedIcon fontSize="small" />
                Copy
              </SidebarItem>
              <SidebarItem>
                <AutoAwesomeOutlinedIcon fontSize="small" />
                Make Template
              </SidebarItem>
              <SidebarItem>
                <ArchiveOutlinedIcon fontSize="small" />
                Archive
              </SidebarItem>
              <SidebarItem>
                <ShareOutlinedIcon fontSize="small" />
                Share
              </SidebarItem>
            </Stack>
          </Grid>
        </Grid>
      </Box>
    </Modal>
  )
}

export default ActiveCard