import { React } from 'react'
import Box from '@mui/material/Box'
import Avatar from '@mui/material/Avatar'
import Tooltip from '@mui/material/Tooltip'
import Popover from '@mui/material/Popover'
import Badge from '@mui/material/Badge'
import AddIcon from '@mui/icons-material/Add'
import CheckCircleIcon from '@mui/icons-material/CheckCircle'
import { alpha } from '@mui/material/styles'
import { useSelector } from 'react-redux'
import { selectCurrentActiveBoard } from '~/redux/activeBoard/activeBoardSlice'

import {
  usePopupState,
  bindTrigger,
  bindPopover
} from 'material-ui-popup-state/hooks'

const CARD_MEMBER_ACTIONS = {
  ADD: 'ADD',
  REMOVE: 'REMOVE'
}

/**
 * Component hiển thị và thêm/xóa thành viên tham gia Card
 * @param {Array} cardMemberIds - Mảng các userId đang thuộc Card
 * @param {Function} onUpdateCardMembers - Callback gọi API thêm/gỡ thành viên
 */
function CardUserGroup({ cardMemberIds = [], onUpdateCardMembers }) {
  // Khởi tạo state quản lý Popover bằng material-ui-popup-state
  const popupState = usePopupState({
    variant: 'popover',
    popupId: 'card-all-users-popover'
  })

  // Lấy toàn bộ thành viên của Board hiện tại từ Redux để đối chiếu thông tin user
  const board = useSelector(selectCurrentActiveBoard)

  const FE_CardMembers = cardMemberIds
    .map((id) => board?.FE_allUsers?.find((u) => u._id === id))
    .filter(Boolean)

  // Bật/tắt trạng thái tham gia Card của một thành viên khi bấm vào Avatar trong Popover
  const handleUpdateCardMembers = (user) => {
    const incomingMemberInfo = {
      userId: user._id,
      action: cardMemberIds.includes(user._id)
        ? CARD_MEMBER_ACTIONS.REMOVE
        : CARD_MEMBER_ACTIONS.ADD
    }

    onUpdateCardMembers(incomingMemberInfo)
  }

  return (
    <Box sx={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
      {/* Hiển thị các thành viên đã tham gia Card */}
      {FE_CardMembers.map((user) => (
        <Tooltip title={user?.displayName} key={user?._id}>
          <Avatar
            sx={{ width: 34, height: 34, cursor: 'pointer' }}
            alt={user?.displayName}
            src={user?.avatar}
          />
        </Tooltip>
      ))}

      {/* Nút dấu "+" mở Popover chọn thành viên từ danh sách của Board */}
      <Tooltip title="Add new member">
        <Box
          {...bindTrigger(popupState)}
          sx={{
            width: 34,
            height: 34,
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: '14px',
            fontWeight: 600,
            borderRadius: '50%',
            color: 'text.primary',
            bgcolor: 'background.default',
            border: '1px solid',
            borderColor: 'divider',
            transition: 'all 0.2s ease',
            '&:hover': {
              bgcolor: (theme) => alpha(theme.palette.primary.main, 0.16),
              borderColor: 'primary.main',
              color: 'primary.main'
            }
          }}
        >
          <AddIcon fontSize="small" />
        </Box>
      </Tooltip>

      {/* Popover hiển thị tất cả thành viên của Board kèm dấu tích xanh cho người đã tham gia Card */}
      <Popover
        {...bindPopover(popupState)}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'left' }}
        slotProps={{
          paper: {
            sx: {
              mt: 1,
              borderRadius: '8px',
              bgcolor: 'background.paper',
              border: '1px solid',
              borderColor: 'divider'
            }
          }
        }}
      >
        <Box
          sx={{
            p: 2,
            maxWidth: 260,
            display: 'flex',
            flexWrap: 'wrap',
            gap: 1.5
          }}
        >
          {board?.FE_allUsers?.map((user) => (
            <Tooltip title={user?.displayName} key={user?._id}>
              <Badge
                sx={{ cursor: 'pointer' }}
                overlap="rectangular"
                anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
                badgeContent={
                  cardMemberIds.includes(user?._id) ? (
                    <CheckCircleIcon
                      fontSize="small"
                      sx={{ color: '#27ae60' }}
                    />
                  ) : null
                }
                onClick={() => handleUpdateCardMembers(user)}
              >
                <Avatar
                  sx={{ width: 34, height: 34 }}
                  alt={user?.displayName}
                  src={user?.avatar}
                />
              </Badge>
            </Tooltip>
          ))}
        </Box>
      </Popover>
    </Box>
  )
}

export default CardUserGroup