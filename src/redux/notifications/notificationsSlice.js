import { createSlice, createAsyncThunk } from '@reduxjs/toolkit'
import authorizedAxiosInstance from '~/utils/authorizeAxios'
import { API_ROOT } from '~/utils/constants'

const initialState = {
  currentNotifications: null
}

// Gọi API lấy danh sách thông báo của user hiện tại
export const fetchInvitationsAPI = createAsyncThunk(
  'notifications/fetchInvitationsAPI',
  async () => {
    const response = await authorizedAxiosInstance.get(`${API_ROOT}/v1/invitations`)
    return response.data
  }
)

// Gọi API phản hồi lời mời (ACCEPTED hoặc REJECTED)
export const updateBoardInvitationAPI = createAsyncThunk(
  'notifications/updateBoardInvitationAPI',
  async ({ status, invitationId }) => {
    const response = await authorizedAxiosInstance.patch(`${API_ROOT}/v1/invitations/board/${invitationId}`, { status })
    return response.data
  }
)

export const markInvitationsAsReadAPI = createAsyncThunk(
  'notifications/markInvitationsAsReadAPI',
  async () => {
    const response = await authorizedAxiosInstance.patch(`${API_ROOT}/v1/invitations/mark-as-read`)
    return response.data
  }
)

export const notificationsSlice = createSlice({
  name: 'notifications',
  initialState,
  reducers: {
    clearCurrentNotifications: (state) => {
      state.currentNotifications = null
    },
    updateCurrentNotifications: (state, action) => {
      state.currentNotifications = action.payload
    },
    // Thêm nhanh thông báo mới vào đầu danh sách (dùng khi nhận sự kiện Socket.io)
    addNotification: (state, action) => {
      const incomingInvitation = action.payload
      if (!state.currentNotifications) state.currentNotifications = []
      state.currentNotifications.unshift(incomingInvitation)
    }
  },
  extraReducers: (builder) => {
    builder.addCase(fetchInvitationsAPI.fulfilled, (state, action) => {
      state.currentNotifications = Array.isArray(action.payload) ? action.payload : []
    })

    builder.addCase(updateBoardInvitationAPI.fulfilled, (state, action) => {
      const incomingInvitation = action.payload
      const getInvitation = state.currentNotifications?.find(
        (i) => i._id === incomingInvitation._id
      )
      if (getInvitation) {
        getInvitation.boardInvitation = incomingInvitation.boardInvitation
        getInvitation.isRead = true
      }
    })

    builder.addCase(markInvitationsAsReadAPI.pending, (state) => {
      state.currentNotifications?.forEach((n) => n.isRead = true )
    })
  }
})

export const { clearCurrentNotifications, updateCurrentNotifications, addNotification } = notificationsSlice.actions

export const selectCurrentNotifications = (state) => state.notifications.currentNotifications

export const notificationsReducer = notificationsSlice.reducer