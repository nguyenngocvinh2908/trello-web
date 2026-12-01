import { createSlice } from '@reduxjs/toolkit'

// Khởi tạo giá trị State ban đầu của một Card đang được mở trong Modal
const initialState = {
  currentActiveCard: null,
  isShowModalActiveCard: false
}

// Khởi tạo một Slice trong kho lưu trữ Redux Store
export const activeCardSlice = createSlice({
  name: 'activeCard',
  initialState,
  // Reducers: Nơi xử lý dữ liệu đồng bộ (cập nhật state trực tiếp nhờ thư viện Immer tích hợp sẵn trong Redux Toolkit)
  reducers: {
    // Bật trạng thái hiển thị Modal chi tiết Card (gọi khi người dùng click vào một Card trên Board)
    showModalActiveCard: (state) => {
      state.isShowModalActiveCard = true
    },

    // Xóa dữ liệu Card hiện tại và đóng Modal (gọi khi người dùng bấm nút X hoặc click ra ngoài Modal)
    clearAndHideCurrentActiveCard: (state) => {
      state.currentActiveCard = null
      state.isShowModalActiveCard = false
    },

    // Cập nhật toàn bộ dữ liệu mới nhất cho Card đang mở (sau khi gọi API sửa title, description, cover, comment...)
    updateCurrentActiveCard: (state, action) => {
      const fullCard = action.payload
      state.currentActiveCard = fullCard
    }
  },
  extraReducers: () => {}
})

export const { showModalActiveCard, clearAndHideCurrentActiveCard, updateCurrentActiveCard } = activeCardSlice.actions

// Selectors: Các hàm giúp component lấy dữ liệu từ Redux Store thông qua hook useSelector()
export const selectCurrentActiveCard = (state) => {
  return state.activeCard.currentActiveCard
}

export const selectIsShowModalActiveCard = (state) => {
  return state.activeCard.isShowModalActiveCard
}

// Export reducer để nhúng vào rootReducer trong file src/redux/store.js
export const activeCardReducer = activeCardSlice.reducer