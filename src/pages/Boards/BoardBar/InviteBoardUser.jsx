import React from 'react'
import Box from '@mui/material/Box'
import Typography from '@mui/material/Typography'
import Tooltip from '@mui/material/Tooltip'
import Popover from '@mui/material/Popover'
import Button from '@mui/material/Button'
import IconButton from '@mui/material/IconButton'
import TextField from '@mui/material/TextField'
import Divider from '@mui/material/Divider'
import InputAdornment from '@mui/material/InputAdornment'
import { alpha } from '@mui/material/styles'
import PersonAddIcon from '@mui/icons-material/PersonAdd'
import MailOutlineIcon from '@mui/icons-material/MailOutline'
import CloseIcon from '@mui/icons-material/Close'
import SendRoundedIcon from '@mui/icons-material/SendRounded'
import { useForm } from 'react-hook-form'
import { toast } from 'react-toastify'
import { usePopupState, bindTrigger, bindPopover } from 'material-ui-popup-state/hooks'
import { EMAIL_RULE, EMAIL_RULE_MESSAGE, FIELD_REQUIRED_MESSAGE } from '~/utils/validators'
import { inviteUserToBoardAPI } from '~/apis'

function InviteBoardUser({ boardId }) {
  const popupState = usePopupState({
    variant: 'popover',
    popupId: 'invite-board-user-popover'
  })

  const { register, handleSubmit, reset, formState: { errors } } = useForm()

  // Đóng Popover đồng thời dọn sạch dữ liệu và lỗi validate cũ
  const handleClosePopover = () => {
    popupState.close()
    reset()
  }

  const submitInviteUserToBoard = (data) => {
    const { inviteeEmail } = data
    // Gọi API để gửi lời mời tham gia Board
    inviteUserToBoardAPI({ inviteeEmail, boardId }).then(() => {
      handleClosePopover()
      toast.success('Invitation sent successfully!')
    })

    // Mời một người dùng vào board xong thì gửi emit sự kiên socket lên server để thông báo cho người dùng đó
    //...
  }

  return (
    <Box>
      {/* Nút mở Popover trên thanh BoardBar */}
      <Tooltip title="Invite user to this board">
        <Button
          {...bindTrigger(popupState)}
          variant="outlined"
          startIcon={<PersonAddIcon />}
          sx={{
            color: 'white',
            borderColor: 'rgba(255, 255, 255, 0.7)',
            borderRadius: '8px',
            textTransform: 'none',
            fontWeight: 600,
            px: 1.75,
            transition: 'all 0.2s ease',
            '&:hover': {
              borderColor: 'white',
              bgcolor: 'rgba(255, 255, 255, 0.12)'
            }
          }}
        >
          Invite
        </Button>
      </Tooltip>

      {/* Khung Popover được tùy biến giao diện qua slotProps.paper */}
      <Popover
        {...bindPopover(popupState)}
        onClose={handleClosePopover}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
        transformOrigin={{ vertical: 'top', horizontal: 'right' }}
        slotProps={{
          paper: {
            sx: (theme) => ({
              mt: 1.25,
              width: '400px',
              borderRadius: '14px',
              border: '1px solid',
              borderColor: 'divider',
              boxShadow:
                theme.palette.mode === 'dark'
                  ? '0 16px 36px -6px rgba(0, 0, 0, 0.65), 0 4px 12px -2px rgba(0, 0, 0, 0.4)'
                  : '0 16px 36px -6px rgba(15, 23, 42, 0.16), 0 4px 12px -2px rgba(15, 23, 42, 0.06)',
              overflow: 'hidden'
            })
          }
        }}
      >
        <form onSubmit={handleSubmit(submitInviteUserToBoard)}>
          {/* Header: Icon badge + Tiêu đề + Mô tả ngắn + Nút đóng nhanh */}
          <Box
            sx={{
              px: 2.5,
              pt: 2.25,
              pb: 1.75,
              display: 'flex',
              alignItems: 'flex-start',
              justifyContent: 'space-between',
              gap: 1.5
            }}
          >
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
              <Box
                sx={(theme) => ({
                  width: 38,
                  height: 38,
                  borderRadius: '10px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  bgcolor: alpha(theme.palette.primary.main, 0.12),
                  color: 'primary.main',
                  flexShrink: 0
                })}
              >
                <PersonAddIcon fontSize="small" />
              </Box>
              <Box>
                <Typography sx={{ fontWeight: 700, fontSize: '15px', lineHeight: 1.3 }}>
                  Invite to board
                </Typography>
                <Typography sx={{ fontSize: '12.5px', color: 'text.secondary', mt: 0.25 }}>
                  Collaborate with team members via email
                </Typography>
              </Box>
            </Box>

            <IconButton
              size="small"
              onClick={handleClosePopover}
              sx={{
                color: 'text.secondary',
                mt: -0.5,
                mr: -0.75,
                '&:hover': { bgcolor: 'action.hover', color: 'error.main' }
              }}
            >
              <CloseIcon fontSize="small" />
            </IconButton>
          </Box>

          <Divider />

          {/* Body: Nhãn cố định phía trên + Ô nhập email bo góc mềm mại */}
          <Box sx={{ p: 2.5, display: 'flex', flexDirection: 'column', gap: 2 }}>
            <Box>
              <Typography
                component="label"
                htmlFor="invitee-email-input"
                sx={{
                  display: 'block',
                  fontSize: '13px',
                  fontWeight: 600,
                  mb: 0.75,
                  color: 'text.primary'
                }}
              >
                Email address
              </Typography>
              <TextField
                id="invitee-email-input"
                autoFocus
                fullWidth
                size="small"
                placeholder="name@company.com"
                type="text"
                variant="outlined"
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <MailOutlineIcon sx={{ fontSize: 18, color: 'text.secondary' }} />
                    </InputAdornment>
                  )
                }}
                {...register('inviteeEmail', {
                  required: FIELD_REQUIRED_MESSAGE,
                  pattern: { value: EMAIL_RULE, message: EMAIL_RULE_MESSAGE }
                })}
                error={!!errors['inviteeEmail']}
                helperText={errors['inviteeEmail']?.message}
              />
            </Box>

            {/* Footer: Nút hành động chính */}
            <Box sx={{ display: 'flex', justifyContent: 'flex-end', gap: 1, pt: 0.5 }}>
              <Button
                type="button"
                variant="text"
                color="inherit"
                onClick={handleClosePopover}
                sx={{
                  borderRadius: '8px',
                  textTransform: 'none',
                  fontWeight: 600,
                  color: 'text.secondary'
                }}
              >
                Cancel
              </Button>
              <Button
                className="interceptor-loading"
                type="submit"
                variant="contained"
                color="primary"
                disableElevation
                endIcon={<SendRoundedIcon sx={{ fontSize: '16px !important' }} />}
                sx={{
                  borderRadius: '8px',
                  textTransform: 'none',
                  fontWeight: 600,
                  px: 2.25
                }}
              >
                Send invitation
              </Button>
            </Box>
          </Box>
        </form>
      </Popover>
    </Box>
  )
}

export default InviteBoardUser