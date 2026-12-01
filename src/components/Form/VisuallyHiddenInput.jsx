import React from 'react'
import { styled } from '@mui/material/styles'

// Bộ thuộc tính CSS chuẩn của MUI giúp ẩn thẻ input về mặt thị giác
// mà không làm mất khả năng truy cập (Accessibility) như display: 'none'
const HiddenInputStyles = styled('input')({
  display: 'none'
})

function VisuallyHiddenInput(props) {
  return <HiddenInputStyles {...props} />
}

export default VisuallyHiddenInput