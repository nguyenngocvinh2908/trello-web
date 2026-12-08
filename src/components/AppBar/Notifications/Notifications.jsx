import React from 'react'
import { useState, useEffect } from 'react'
import moment from 'moment'
import Badge from '@mui/material/Badge'
import NotificationsNoneIcon from '@mui/icons-material/NotificationsNone'
import Box from '@mui/material/Box'
import Typography from '@mui/material/Typography'
import Tooltip from '@mui/material/Tooltip'
import Button from '@mui/material/Button'
import Chip from '@mui/material/Chip'
import Popover from '@mui/material/Popover'
import Divider from '@mui/material/Divider'
import Avatar from '@mui/material/Avatar'
import IconButton from '@mui/material/IconButton'
import GroupAddIcon from '@mui/icons-material/GroupAdd'
import DoneIcon from '@mui/icons-material/Done'
import NotInterestedIcon from '@mui/icons-material/NotInterested'
import { alpha } from '@mui/material/styles'
import { usePopupState, bindTrigger, bindPopover } from 'material-ui-popup-state/hooks'
import { useSelector, useDispatch } from 'react-redux'
import { useNavigate } from 'react-router-dom'
import {
  addNotification,
  fetchInvitationsAPI,
  updateBoardInvitationAPI,
  markInvitationsAsReadAPI,
  selectCurrentNotifications
} from '~/redux/notifications/notificationsSlice'
import { selectCurrentUser } from '~/redux/user/userSlice'
import { BOARD_INVITATION_STATUS } from '~/utils/constants'
import { socketIoInstance } from '~/socketClient'

function Notifications() {
  const dispatch = useDispatch()
  const navigate = useNavigate()
  const notifications = useSelector(selectCurrentNotifications)
  const currentUser = useSelector(selectCurrentUser)

  const popupState = usePopupState({
    variant: 'popover',
    popupId: 'notifications-popover'
  })
  const triggerProps = bindTrigger(popupState)

  // Tải danh sách lời mời khi AppBar được mount
  useEffect(() => {
    dispatch(fetchInvitationsAPI())

    const onReceiveNewInvitation = (invitation) => {
      // Chỉ cập nhật thông báo nếu user đang đăng nhập chính là người được mời
      if (invitation?.inviteeId === currentUser?._id) {
        // 1. Đẩy bản ghi lời mời mới lên đầu danh sách trong Redux
        dispatch(addNotification(invitation))
      }
    }

    // Đăng ký lắng nghe sự kiện từ server
    socketIoInstance.on('BE_USER_INVITED_TO_BOARD', onReceiveNewInvitation)

    // Hủy đăng ký sự kiện khi unmount để tránh lặp listener gây nhân đôi thông báo
    return () => {
      socketIoInstance.off('BE_USER_INVITED_TO_BOARD', onReceiveNewInvitation)
    }
  }, [currentUser?._id, dispatch])

  // Số lượng lời mời đang chờ người dùng phản hồi
  const pendingCount = notifications?.filter((n) => n?.boardInvitation?.status === BOARD_INVITATION_STATUS.PENDING).length || 0

  const unreadCount = notifications?.filter((n) => !n?.isRead).length || 0
  const handleOpenNotifications = (event) => {
    triggerProps.onClick(event)
    if (unreadCount > 0) dispatch(markInvitationsAsReadAPI())
  }

  // Gửi phản hồi Accept hoặc Reject lời mời tham gia Board
  const updateBoardInvitation = (status, invitationId) => {
    dispatch(updateBoardInvitationAPI({ status, invitationId })).then((res) => {
      if (res.payload?.boardInvitation?.status === BOARD_INVITATION_STATUS.ACCEPTED) {
        popupState.close()
        navigate(`/boards/${res.payload.boardInvitation.boardId}`)
      }
    })
  }

  return (
    <Box>
      {/* Biểu tượng chuông thông báo trên AppBar */}
      <Tooltip title="Notifications">
        <IconButton
          {...triggerProps}
          onClick={handleOpenNotifications}
          size="small"
          sx={{ '&:hover': { bgcolor: 'rgba(255, 255, 255, 0.14)' } }}
        >
          <Badge
            color="warning"
            badgeContent={unreadCount > 0 ? unreadCount : null}
          >
            <NotificationsNoneIcon sx={{ color: 'white' }} />
          </Badge>
        </IconButton>
      </Tooltip>

      {/* Popover danh sách thông báo */}
      <Popover
        {...bindPopover(popupState)}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
        transformOrigin={{ vertical: 'top', horizontal: 'right' }}
        slotProps={{
          paper: {
            sx: ({ mt: 1.5, width: '380px', maxWidth: '92vw' })
          }
        }}
      >
        {/* Header */}
        <Box sx={{ px: 2.25, py: 1.75, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }} >
          <Typography sx={{ fontWeight: 700, fontSize: '15px' }}>
            Notifications
          </Typography>
          {pendingCount > 0 && (
            <Chip size="small" color="primary" label={`${pendingCount} pending`} sx={{ fontWeight: 600, fontSize: '12px', height: '22px' }} />
          )}
        </Box>

        <Divider />

        {/* Danh sách lời mời có thanh cuộn */}
        <Box sx={{ p: '0px 4px 0px 0px ' }}>
          <Box
            sx={{
              p: '0px 4px 0px 0px',
              maxHeight: '400px',
              overflowY: 'auto',
              '&::-webkit-scrollbar-track': { m: 1 },
              '&::-webkit-scrollbar-thumb': { bgcolor: 'divider', borderRadius: 1 },
              '&::-webkit-scrollbar-thumb:hover': { bgcolor: 'text.secondary' }
            }}
          >
            {(!notifications || notifications.length === 0) && (
              <Box sx={{ py: 5, px: 2, textAlign: 'center' }}>
                <Typography sx={{ fontSize: '14px', color: 'text.secondary' }}>
                  You do not have any new notifications.
                </Typography>
              </Box>
            )}

            {notifications?.map((notification, index) => {
              const status = notification?.boardInvitation?.status
              const isPending = status === BOARD_INVITATION_STATUS.PENDING

              return (
                <Box key={notification._id}>
                  <Box
                    sx={(theme) => ({
                      p: 2,
                      display: 'flex',
                      gap: 1.5,
                      bgcolor: isPending ? alpha(theme.palette.primary.main, 0.05) : 'transparent',
                      transition: 'background-color 0.2s ease',
                      '&:hover': { bgcolor: 'action.hover' }
                    })}
                  >
                    <Avatar
                      src={notification?.inviter?.avatar}
                      alt={notification?.inviter?.displayName}
                      sx={{ width: 38, height: 38, mt: 0.25 }}
                    />

                    <Box sx={{ flex: 1, minWidth: 0 }}>
                      <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 0.75 }}>
                        <GroupAddIcon
                          sx={{ fontSize: 17, color: 'primary.main', mt: 0.3, flexShrink: 0 }}
                        />
                        <Typography sx={{ fontSize: '14px', lineHeight: 1.45 }}>
                          <Typography component="span" sx={{ fontWeight: 700, fontSize: 'inherit' }}>
                            {notification?.inviter?.displayName}
                          </Typography>{' '}
                          invited you to join the board{' '}
                          <Typography component="span" sx={{ fontWeight: 700, fontSize: 'inherit' }}>
                            {notification?.board?.title}
                          </Typography>
                        </Typography>
                      </Box>

                      <Typography
                        sx={{ fontSize: '12px', color: 'text.secondary', mt: 0.5, pl: '23px' }}
                      >
                        {moment(notification?.createdAt).format('llll')}
                      </Typography>

                      {/* Nút Accept / Reject khi lời mời đang PENDING */}
                      {isPending && (
                        <Box
                          sx={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: 1,
                            mt: 1.25,
                            pl: '23px'
                          }}
                        >
                          <Button
                            className="interceptor-loading"
                            variant="contained"
                            color="success"
                            size="small"
                            disableElevation
                            onClick={() => updateBoardInvitation( BOARD_INVITATION_STATUS.ACCEPTED, notification._id)}
                            sx={{ borderRadius: '7px', textTransform: 'none', fontWeight: 600 }}
                          >
                            Accept
                          </Button>
                          <Button
                            className="interceptor-loading"
                            variant="outlined"
                            color="inherit"
                            size="small"
                            onClick={() => updateBoardInvitation(BOARD_INVITATION_STATUS.REJECTED, notification._id)}
                            sx={{ borderRadius: '7px', textTransform: 'none', fontWeight: 600, borderColor: 'divider' }}
                          >
                            Reject
                          </Button>
                        </Box>
                      )}

                      {/* Chip hiển thị trạng thái sau khi đã phản hồi */}
                      {!isPending && (
                        <Box sx={{ mt: 1, pl: '23px' }}>
                          {status === BOARD_INVITATION_STATUS.ACCEPTED && (
                            <Chip
                              icon={<DoneIcon />}
                              label="Accepted"
                              color="success"
                              size="small"
                              variant="outlined"
                              sx={{ fontWeight: 600 }}
                            />
                          )}
                          {status === BOARD_INVITATION_STATUS.REJECTED && (
                            <Chip
                              icon={<NotInterestedIcon />}
                              label="Rejected"
                              size="small"
                              variant="outlined"
                              sx={{ fontWeight: 600 }}
                            />
                          )}
                        </Box>
                      )}
                    </Box>
                  </Box>

                  {index !== notifications.length - 1 && <Divider />}
                </Box>
              )
            })}
          </Box>
        </Box>
      </Popover>
    </Box>
  )
}

export default Notifications