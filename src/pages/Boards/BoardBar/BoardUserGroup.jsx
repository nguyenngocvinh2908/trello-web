import { React } from 'react'
import Box from '@mui/material/Box'
import Avatar from '@mui/material/Avatar'
import Tooltip from '@mui/material/Tooltip'
import Popover from '@mui/material/Popover'
import {
  usePopupState,
  bindTrigger,
  bindPopover
} from 'material-ui-popup-state/hooks'

/**
 * Component hiển thị danh sách Avatar thành viên của Board trên BoardBar
 * Hỗ trợ bấm vào ô "+N" để mở Popover xem toàn bộ thành viên còn lại
 * @param {Array} boardUsers - Mảng danh sách user thuộc Board (owners + members)
 * @param {number} limit - Số lượng avatar hiển thị tối đa trước khi gom vào nút "+N"
 */
function BoardUserGroup({ boardUsers = [], limit = 6 }) {
  // Khởi tạo state quản lý Popover bằng thư viện material-ui-popup-state
  const popupState = usePopupState({
    variant: 'popover', // Khởi tạo component <Popover></Popover> hay <Popper></Popper>...
    popupId: 'board-all-users-popover' // Mã định danh
  })

  return (
    <Box sx={{ display: 'flex', gap: '6px' }}>
      {/* Hiển thị các avatar đầu tiên trong giới hạn limit */}
      {boardUsers.slice(0, limit).map((user, index) => (
        <Tooltip title={user?.displayName} key={index}>
          <Avatar
            sx={{ width: 34, height: 34, cursor: 'pointer' }}
            alt={user?.displayName}
            src={user?.avatar}
          />
        </Tooltip>
      ))}

      {/* Nếu tổng số thành viên vượt quá limit thì hiện thêm nút "+N" */}
      {boardUsers.length > limit && (
        <Tooltip title="Show more">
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
              color: 'white',
              backgroundColor: '#a4b0be',
              transition: 'background-color 0.2s ease',
              '&:hover': {
                backgroundColor: '#747d8c'
              }
            }}
          >
            +{boardUsers.length - limit}
          </Box>
        </Tooltip>
      )}

      {/* Popover xổ xuống hiển thị toàn bộ thành viên trong Board */}
      <Popover
        {...bindPopover(popupState)}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'left' }}
        transformOrigin={{ vertical: 'top', horizontal: 'left' }}
        slotProps={{
          paper: {
            sx: {
              mt: 1,
              borderRadius: 2.5,
              border: '1px solid',
              borderColor: 'divider',
              bgcolor: 'background.paper'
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
            gap: 1.25
          }}
        >
          {boardUsers.map((user) => (
            <Tooltip title={user?.displayName} key={user?._id}>
              <Avatar
                sx={{ width: 34, height: 34, cursor: 'pointer' }}
                alt={user?.displayName}
                src={user?.avatar}
              />
            </Tooltip>
          ))}
        </Box>
      </Popover>
    </Box>
  )
}

export default BoardUserGroup