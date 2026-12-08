export const API_ROOT = 'http://localhost:8017'

// Số lượng Board hiển thị tối đa trên mỗi trang (khớp với limit mặc định ở Backend)
export const DEFAULT_PAGE = 1
export const DEFAULT_ITEMS_PER_PAGE = 8

// Định nghĩa các loại quyền riêng tư của Board
export const BOARD_TYPES = {
  PUBLIC: 'PUBLIC',
  PRIVATE: 'PRIVATE'
}

export const BOARD_INVITATION_STATUS = {
  PENDING: 'PENDING',
  ACCEPTED: 'ACCEPTED',
  REJECTED: 'REJECTED'
}

export const CARD_MEMBER_ACTIONS = {
  ADD: 'ADD',
  REMOVE: 'REMOVE'
}