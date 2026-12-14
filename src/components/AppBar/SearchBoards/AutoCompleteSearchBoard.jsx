import React from 'react'
import { useState, useCallback } from 'react'
import TextField from '@mui/material/TextField'
import Autocomplete from '@mui/material/Autocomplete'
import CircularProgress from '@mui/material/CircularProgress'
import InputAdornment from '@mui/material/InputAdornment'
import Box from '@mui/material/Box'
import Typography from '@mui/material/Typography'
import SearchIcon from '@mui/icons-material/Search'
import DashboardOutlinedIcon from '@mui/icons-material/DashboardOutlined'
import { createSearchParams, useNavigate } from 'react-router-dom'
import { fetchBoardsAPI } from '~/apis'
import { useDebounceFn } from '~/customHooks/useDebounceFn'

function AutoCompleteSearchBoard() {
  const navigate = useNavigate()

  // Trạng thái đóng/mở danh sách gợi ý của Autocomplete
  const [open, setOpen] = useState(false)
  // Danh sách các Board khớp với từ khóa tìm kiếm
  const [boards, setBoards] = useState(null)
  // Trạng thái xoay loading khi đang gọi API
  const [loading, setLoading] = useState(false)

  // Xử lý nhận data nhập vào từ input sau đó gọi API lấy kết quả về
  const handleInputSearchChange = useCallback((event) => {
    const searchValue = event.target?.value?.trim()
    if (!searchValue) {
      setBoards(null)
      return
    }

    // Dùng createSearchParams của react-router-dom để tạo searchPath chuẩn với q[title]
    const searchPath = `?${createSearchParams({ 'q[title]': searchValue })}`

    // Gọi API
    setLoading(true)
    fetchBoardsAPI(searchPath)
      .then((res) => {
        setBoards(res.boards || [])
      })
      .finally(() => {
        // Luôn tắt loading trong finally dù API thành công hay lỗi
        setLoading(false)
      })
  }, [])

  // Bọc hàm handleInputSearchChange vào useDebounceFn, dừng gõ 1s mới gọi API
  const debounceSearchBoard = useDebounceFn(handleInputSearchChange, 1000)

  // Điều hướng sang trang chi tiết Board khi người dùng chọn một kết quả
  const handleSelectedBoard = (event, selectedBoard) => {
    if (selectedBoard?._id) {
      navigate(`/boards/${selectedBoard._id}`)
    }
  }

  return (
    <Autocomplete
      sx={{ width: { xs: 180, sm: 240, md: 280 } }}
      id="asynchronous-search-board"
      noOptionsText={
        <Typography sx={{ fontSize: '14px', color: 'text.secondary', py: 0.5, textAlign: 'center' }}>
          {!boards ? 'Type board title to search...' : 'No matching boards found.'}
        </Typography>
      }
      open={open}
      onOpen={() => setOpen(true)}
      onClose={() => {
        setOpen(false)
        setBoards(null)
      }}
      getOptionLabel={(board) => board.title}
      options={boards || []}
      isOptionEqualToValue={(option, value) => option._id === value._id}
      loading={loading}
      onInputChange={debounceSearchBoard}
      onChange={handleSelectedBoard}
      // Lọc phía client = false vì dữ liệu đã được lọc trực tiếp từ Backend
      filterOptions={(x) => x}
      slotProps={{
        paper: { sx: { mt: 1.25, pr: '4px' } },
        listbox: {
          sx: {
            maxHeight: '340px',
            overflowY: 'auto',
            '&::-webkit-scrollbar-thumb': {
              backgroundColor: 'divider',
              borderRadius: '4px'
            },
            '&::-webkit-scrollbar-track': { m: 1 }
          }
        }
      }}
      renderOption={(props, option) => {
        const { key, ...optionProps } = props
        return (
          <Box
            component="li"
            key={option._id}
            {...optionProps}
            sx={{
              display: 'flex',
              alignItems: 'center',
              gap: 1.25,
              borderRadius: '4px',
              mr: '4px'
            }}
          >
            <DashboardOutlinedIcon sx={{ fontSize: 18, color: 'primary.main', flexShrink: 0 }} />
            <Box sx={{ minWidth: 0, flex: 1 }}>
              <Typography noWrap sx={{ fontSize: '14px', fontWeight: 600 }}>
                {option.title}
              </Typography>
              {option.description && (
                <Typography noWrap sx={{ fontSize: '12px', color: 'text.secondary' }}>
                  {option.description}
                </Typography>
              )}
            </Box>
          </Box>
        )
      }}
      renderInput={(params) => (
        <TextField
          {...params}
          label="Search boards..."
          size="small"
          InputProps={{
            ...params.InputProps,
            startAdornment: (
              <InputAdornment position="start">
                <SearchIcon sx={{ color: 'white', fontSize: 20 }} />
              </InputAdornment>
            ),
            endAdornment: (
              <>
                {loading ? <CircularProgress sx={{ color: 'white' }} size={18} /> : null}
                {params.InputProps.endAdornment}
              </>
            )
          }}
          sx={{
            '& label': { color: 'rgba(255, 255, 255, 0.8)' },
            '& input': { color: 'white' },
            '& label.Mui-focused': { color: 'white' },
            '& .MuiOutlinedInput-root': {
              borderRadius: '4px',
              transition: 'background-color 0.2s ease',
              '& fieldset': { borderColor: 'rgba(255, 255, 255, 0.45)' },
              '&:hover': {
                '& fieldset': { borderColor: 'white' }
              },
              '&.Mui-focused': {
                '& fieldset': { borderColor: 'white' }
              }
            },
            '& .MuiSvgIcon-root': { color: 'white' }
          }}
        />
      )}
    />
  )
}

export default AutoCompleteSearchBoard