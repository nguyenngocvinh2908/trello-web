// import axios from 'axios'
import authorizedAxiosInstance from '~/utils/authorizeAxios'
import { API_ROOT } from '~/utils/constants'
import { toast } from 'react-toastify'


// *Boards*
// Đã move vào redux
// export const fetchBoardDetailsAPI = async (boardId) => {
//   const response = await axios.get(`${API_ROOT}/v1/boards/${boardId}`)
//   return response.data
// }
export const fetchBoardsAPI = async (searchPath) => {
  const response = await authorizedAxiosInstance.get(`${API_ROOT}/v1/boards${searchPath}`)
  return response.data
}

export const createNewBoardAPI = async (data) => {
  const response = await authorizedAxiosInstance.post(`${API_ROOT}/v1/boards`, data)
  return response.data
}

export const updateBoardDetailsAPI = async (boardId, updateData) => {
  const response = await authorizedAxiosInstance.patch(`${API_ROOT}/v1/boards/${boardId}`, updateData)
  return response.data
}

export const moveCardToDifferentColumnAPI = async (updateData) => {
  const response = await authorizedAxiosInstance.patch(`${API_ROOT}/v1/boards/supports/moving-card`, updateData)
  return response.data
}

// *Columns*
export const createNewColumnAPI = async (newColumnData) => {
  const response = await authorizedAxiosInstance.post(`${API_ROOT}/v1/columns`, newColumnData)
  return response.data
}

export const updateColumnDetailsAPI = async (columnId, updateData) => {
  const response = await authorizedAxiosInstance.patch(`${API_ROOT}/v1/columns/${columnId}`, updateData)
  return response.data
}

export const deleteColumnDetailsAPI = async (columnId) => {
  const response = await authorizedAxiosInstance.delete(`${API_ROOT}/v1/columns/${columnId}`)
  return response.data
}

// *Cards*
export const createNewCardAPI = async (newCardData) => {
  const response = await authorizedAxiosInstance.post(`${API_ROOT}/v1/cards`, newCardData)
  return response.data
}

// Cập nhật chi tiết Card trong ActiveCard Modal
export const updateCardDetailsAPI = async (cardId, updateData) => {
  const response = await authorizedAxiosInstance.patch(`${API_ROOT}/v1/cards/${cardId}`, updateData)
  return response.data
}

// *Users*
export const registerUserAPI = async (data) => {
  const response = await authorizedAxiosInstance.post(`${API_ROOT}/v1/users/register`, data)
  toast.success('Account created successfully! Please check and verify your account before logging in!', {
    theme: 'colored'
  })
  return response.data
}

export const verifyUserAPI = async (data) => {
  const response = await authorizedAxiosInstance.patch(`${API_ROOT}/v1/users/verify`, data)
  toast.success('Account verified successfully! Now you can login to enjoy our services! Have a good day!', {
    theme: 'colored'
  })
  return response.data
}

export const refreshTokenAPI = async () => {
  const response = await authorizedAxiosInstance.get(`${API_ROOT}/v1/users/refresh_token`)
  return response.data
}

// *Comments*
// Lấy danh sách bình luận theo cardId (có phân trang)
export const fetchCardCommentsAPI = async (cardId) => {
  const response = await authorizedAxiosInstance.get(`${API_ROOT}/v1/comments?cardId=${cardId}`)
  return response.data
}

// Tạo bình luận mới cho Card
export const createNewCommentAPI = async (data) => {
  const response = await authorizedAxiosInstance.post(`${API_ROOT}/v1/comments`, data)
  return response.data
}

// Chỉnh sửa nội dung bình luận
export const updateCommentAPI = async (commentId, data) => {
  const response = await authorizedAxiosInstance.patch(`${API_ROOT}/v1/comments/${commentId}`, data)
  return response.data
}

// Xóa bình luận
export const deleteCommentAPI = async (commentId) => {
  const response = await authorizedAxiosInstance.delete(`${API_ROOT}/v1/comments/${commentId}`)
  return response.data
}

// ** Invitations
export const inviteUserToBoardAPI = async (data) => {
  const response = await authorizedAxiosInstance.post(`${API_ROOT}/v1/invitations/board`, data)
  return response.data
}