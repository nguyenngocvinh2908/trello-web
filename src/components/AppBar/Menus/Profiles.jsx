import React from 'react'
import Box from '@mui/material/Box'
import Typography from '@mui/material/Typography'
import Popover from '@mui/material/Popover'
import MenuItem from '@mui/material/MenuItem'
import Divider from '@mui/material/Divider'
import ListItemIcon from '@mui/material/ListItemIcon'
import Avatar from '@mui/material/Avatar'
import IconButton from '@mui/material/IconButton'
import Tooltip from '@mui/material/Tooltip'
import { alpha } from '@mui/material/styles'
import PersonOutlineIcon from '@mui/icons-material/PersonOutline'
import PersonAdd from '@mui/icons-material/PersonAdd'
import Settings from '@mui/icons-material/Settings'
import Logout from '@mui/icons-material/Logout'

import { usePopupState, bindTrigger, bindPopover } from 'material-ui-popup-state/hooks'
import { useSelector, useDispatch } from 'react-redux'
import { selectCurrentUser, logoutUserAPI } from '~/redux/user/userSlice'
import { useConfirm } from 'material-ui-confirm'
import { Link } from 'react-router-dom'

const STYLE_MENU_ITEM = {
  borderRadius: '8px',
  py: 1,
  px: 1.5,
  fontSize: '14px',
  fontWeight: 500,
  transition: 'all 0.15s ease'
}

function Profiles() {
  const popupState = usePopupState({
    variant: 'popover',
    popupId: 'profiles-popover'
  })

  const dispatch = useDispatch()
  const currentUser = useSelector(selectCurrentUser)

  const confirmLogout = useConfirm()
  const handleLogout = async () => {
    // Đóng Popover trước khi bật hộp thoại xác nhận để tránh bị chồng lớp UI
    popupState.close()

    const { confirmed } = await confirmLogout({
      title: 'Log out of your account?',
      confirmationText: 'Confirm',
      cancellationText: 'Cancel'
    })

    if (confirmed) dispatch(logoutUserAPI())
  }

  return (
    <Box>
      <Tooltip title="Account settings">
        <IconButton
          {...bindTrigger(popupState)}
          size="small"
          sx={{
            p: 0.35,
            border: '1.5px solid',
            borderColor: popupState.isOpen ? 'white' : 'rgba(255, 255, 255, 0.35)',
            transition: 'all 0.2s ease',
            '&:hover': {
              borderColor: 'white',
              bgcolor: 'rgba(255, 255, 255, 0.14)'
            }
          }}
        >
          <Avatar
            sx={{ width: 32, height: 32 }}
            alt={currentUser?.displayName}
            src={currentUser?.avatar}
          />
        </IconButton>
      </Tooltip>

      {/* Kế thừa sẵn borderRadius, viền và customShadows.popover từ theme.js */}
      <Popover
        {...bindPopover(popupState)}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
        transformOrigin={{ vertical: 'top', horizontal: 'right' }}
        slotProps={{
          paper: {
            sx: {
              mt: 1.5,
              width: '300px'
            }
          }
        }}
      >
        {/* Header hiển thị thông tin tài khoản hiện tại */}
        <Box
          sx={(theme) => ({
            px: 2,
            py: 1.75,
            display: 'flex',
            alignItems: 'center',
            gap: 1.5,
            bgcolor: alpha(theme.palette.primary.main, 0.04)
          })}
        >
          <Avatar
            sx={{ width: 40, height: 40 }}
            alt={currentUser?.displayName}
            src={currentUser?.avatar}
          />
          <Box sx={{ minWidth: 0, flex: 1 }}>
            <Typography noWrap sx={{ fontWeight: 700, fontSize: '14px', lineHeight: 1.3 }}>
              {currentUser?.displayName}
            </Typography>
            <Typography noWrap sx={{ fontSize: '12.5px', color: 'text.secondary', mt: 0.25 }}>
              {currentUser?.email}
            </Typography>
          </Box>
        </Box>

        <Divider />

        {/* Nhóm điều hướng tài khoản */}
        <Box sx={{ p: 1, display: 'flex', flexDirection: 'column', gap: 0.25 }}>
          <Link to="/settings/account" style={{ textDecoration: 'none', color: 'inherit' }}>
            <MenuItem
              onClick={popupState.close}
              sx={STYLE_MENU_ITEM}
            >
              <ListItemIcon sx={{ color: 'text.secondary' }}>
                <PersonOutlineIcon />
              </ListItemIcon>
              Profile
            </MenuItem>
          </Link>

          <MenuItem
            onClick={popupState.close}
            sx={STYLE_MENU_ITEM}
          >
            <ListItemIcon sx={{ color: 'text.secondary' }}>
              <PersonAdd fontSize="small" />
            </ListItemIcon>
            Add another account
          </MenuItem>

          <Link to="/settings" style={{ textDecoration: 'none', color: 'inherit' }}>
            <MenuItem
              onClick={popupState.close}
              sx={STYLE_MENU_ITEM}
            >
              <ListItemIcon sx={{ color: 'text.secondary' }}>
                <Settings fontSize="small" />
              </ListItemIcon>
              Settings
            </MenuItem>
          </Link>
        </Box>

        <Divider />

        {/* Nút đăng xuất tách riêng phía dưới */}
        <Box sx={{ p: 1 }}>
          <MenuItem
            onClick={handleLogout}
            sx={(theme) => (
              {
                fontWeight: 600,
                color: 'error.main',
                transition: 'all 0.15s ease',
                '&:hover': {
                  bgcolor: alpha(theme.palette.error.main, 0.08),
                  color: 'error.dark',
                  '& .logout-icon': { color: 'error.dark' }
                }
              }
            )}
          >
            <ListItemIcon sx={{ minWidth: '32px !important', color: 'error.main' }}>
              <Logout className="logout-icon" fontSize="small" />
            </ListItemIcon>
            Logout
          </MenuItem>
        </Box>
      </Popover>
    </Box>
  )
}

export default Profiles