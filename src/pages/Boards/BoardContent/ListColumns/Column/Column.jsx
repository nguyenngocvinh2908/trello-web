import React, { useState } from 'react'
import { useColorScheme } from '@mui/material/styles'
import Menu from '@mui/material/Menu'
import MenuItem from '@mui/material/MenuItem'
import ListItemText from '@mui/material/ListItemText'
import ListItemIcon from '@mui/material/ListItemIcon'
import ExpandMoreIcon from '@mui/icons-material/ExpandMore'
import Divider from '@mui/material/Divider'
import ContentCut from '@mui/icons-material/ContentCut'
import ContentCopy from '@mui/icons-material/ContentCopy'
import ContentPaste from '@mui/icons-material/ContentPaste'
import AddCardIcon from '@mui/icons-material/AddCard'
import Cloud from '@mui/icons-material/Cloud'
import Tooltip from '@mui/material/Tooltip'
import DeleteIcon from '@mui/icons-material/Delete'
import Button from '@mui/material/Button'
import DragHandleIcon from '@mui/icons-material/DragHandle'
import Box from '@mui/material/Box'
import TextField from '@mui/material/TextField'
import ListCards from './ListCards/ListCards'
import CloseIcon from '@mui/icons-material/Close'

import { cloneDeep } from 'lodash'
import { toast } from 'react-toastify'
import { useSortable } from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'

import { useConfirm } from 'material-ui-confirm'
import { createNewCardAPI, deleteColumnDetailsAPI, updateColumnDetailsAPI } from '~/apis/index'
import { useDispatch, useSelector } from 'react-redux'
import {
  updateCurrentActiveBoard,
  selectCurrentActiveBoard
} from '~/redux/activeBoard/activeBoardSlice'
import ToggleFocusInput from '~/components/Form/ToggleFocusInput'

function Column({ column }) {
  const { mode } = useColorScheme()

  const dispatch = useDispatch()
  const board = useSelector(selectCurrentActiveBoard)

  const [anchorEl, setAnchorEl] = React.useState(null)
  const open = Boolean(anchorEl)
  const handleClick = (event) => {
    setAnchorEl(event.currentTarget)
  }
  const handleClose = () => {
    setAnchorEl(null)
  }

  // Cards đã đắp sắp xếp ở compoent cha cao nhất
  const orderedCards = column.cards

  // Dnd Trello
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: column._id, // Kéo Thả Id Của Colum
    data: { ...column }
  })

  // Custom css cho phần tử kéo (drag)
  const dndKitColumnstyle = {
    // touchAction: 'none', // Dành cho trường hợp touch default
    // Nếu dùng CSS.Tranform theo dox thì lỗi strech drag -> Fix dùng Translate
    transform: CSS.Translate.toString(transform),
    transition,
    // Chiều cao của các column phải luôn bằng nhau để tránh pug kéo thả. Lưu ý phải kết hợp với [...listeners] ở box để kéo đúng chiều cao thật của nó
    height: '100%',
    opacity: isDragging ? 0.5 : undefined
  }

  // Xử lý add new cart
  const [openNewCardForm, setOpenNewCardForm] = useState(false)
  const [newCardTitle, setNewCardTitle] = useState('')

  const toggleOpenNewCardForm = () => setOpenNewCardForm(!openNewCardForm)

  const addNewCard = async () => {
    if (!newCardTitle.trim()) {
      toast.error('Please enter Card Title!')
      return
    }
    // Tạo dữ liêu Card để gọi API
    const newCardData = {
      title: newCardTitle,
      columnId: column._id
    }

    // Gọi API tạo mới card và làm lại dữ liệu state Board
    const createdCard = await createNewCardAPI({
      ...newCardData,
      boardId: board._id
    })

    // Cập nhật lại state Board (dùng cloneDeep để đảm bảo tính bất biến Immutability)
    const newBoard = cloneDeep(board)
    const columnToUpdate = newBoard.columns.find(column => column._id === createdCard.columnId)

    if (columnToUpdate) {
      // Nếu column đang rỗng (chỉ chứa thẻ giữ chỗ FE_PlaceholderCard) thì thay thế hoàn toàn
      if (columnToUpdate.cards.some(card => card.FE_PlaceholderCard)) {
        columnToUpdate.cards = [createdCard]
        columnToUpdate.cardOrderIds = [createdCard._id]
      } else {
        // Ngược lại nếu column đã có sẵn card thật thì push vào cuối mảng
        columnToUpdate.cards.push(createdCard)
        columnToUpdate.cardOrderIds.push(createdCard._id)
      }
    }
    // setBoard(newBoard)
    dispatch(updateCurrentActiveBoard(newBoard))

    // Đóng trạng thái add Card $ clear inputAddNewCard
    toggleOpenNewCardForm()
    setNewCardTitle('')
  }

  // Xử lý xóa column và cards bên trong nó
  const confirmDeleteColumn = useConfirm()
  const handleDeleteColumn = async () => {
    // Gỡ focus khỏi thẻ <div> của Column trước khi Dialog gắn aria-hidden lên #root
    if (document.activeElement instanceof HTMLElement) {
      document.activeElement.blur()
    }

    const { confirmed } = await confirmDeleteColumn({
      title: 'Delete Column?',
      description: 'This action will permanently delete your Column and its Cards!',
      confirmationText: 'Confirm',
      cancellationText: 'Cancel'
    })

    if (confirmed) {
      // Gọi API và Update cho chuẩn dữ liệu state Board
      // Trường hợp này tương tự như moveColumns về tính bất biến Immutability
      const newBoard = { ...board }
      newBoard.columns = newBoard.columns.filter(c => c._id !== column._id)
      newBoard.columnOrderIds = newBoard.columnOrderIds.filter(_id => _id !== column._id)
      // setBoard(newBoard)
      dispatch(updateCurrentActiveBoard(newBoard))

      // Gọi API để xử lý phía BE
      deleteColumnDetailsAPI(column._id).then(res => {
        toast.success(res?.deleteResult || 'Column deleted successfully!')
      })
    }
  }

  // Func Update Column Title
  const onUpdateColumnTitle = (newTitle) => {
    // Gọi API updateColumnDetailsAPI và xử lý dữ liệu board trong redux
    toast.promise(
      updateColumnDetailsAPI(column._id, { title: newTitle }),
      {
        pending: 'Updating column title...',
        success: 'Column title updated successfully!'
      }
    ).then(() => {
      // Clone sâu state board từ Redux trước khi chỉnh sửa
      const newBoard = cloneDeep(board)
      const columnToUpdate = newBoard.columns.find((c) => c._id === column._id)
      if (columnToUpdate) columnToUpdate.title = newTitle

      // Cập nhật lại activeBoard trong Redux Store
      dispatch(updateCurrentActiveBoard(newBoard))
    })
  }

  return (
    // Phải bọc div ở dây vì vấn đề chiều cao của column khi kéo thả sẽ bị bug
    <div ref={setNodeRef} style={dndKitColumnstyle} { ...attributes }>
      <Box
        { ...listeners }
        sx={{
          display: 'flex',
          flexDirection: 'column',
          minWidth: '300px',
          maxWidth: '300px',
          bgcolor: (mode === 'dark' ? '#333643' : '#ebecf0'),
          ml: 2,
          borderRadius: '6px',
          maxHeight: (theme) => `calc(${theme.trelloCustom.boardContentHeight} - ${theme.spacing(5)})`
        }}
      >
        {/* Column Header */}
        <Box
          sx={{
            height: (theme) => theme.trelloCustom.columnHeaderHeight,
            p: 2,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between'
          }}
        >
          <ToggleFocusInput value={column?.title} onChangedValue={onUpdateColumnTitle} data-no-dnd='true' />
          <Box>
            <Tooltip title="More Options">
              <ExpandMoreIcon
                sx={{ color: 'text.primary', cursor: 'pointer' }}
                id="basic-column-button"
                aria-controls={open ? 'basic-column-menu' : undefined}
                aria-haspopup="true"
                aria-expanded={open ? 'true' : undefined}
                onClick={handleClick}
              />
            </Tooltip>
            <Menu
              id="basic-column-menu"
              anchorEl={anchorEl}
              open={open}
              onClose={handleClose}
              onClick={handleClose}
              slotProps={{
                list: {
                  'aria-labelledby': 'basic-column-button'
                }
              }}
            >
              <MenuItem
                sx={{
                  '&:hover': {
                    color: 'success.light',
                    '& .add-card-icon': { color: 'success.light' }
                  }
                }}
                onClick={toggleOpenNewCardForm}

              >
                <ListItemIcon>
                  <AddCardIcon className='add-card-icon' fontSize="small" />
                </ListItemIcon>
                <ListItemText>Add new card</ListItemText>
              </MenuItem>

              <MenuItem>
                <ListItemIcon><ContentCut fontSize="small" /></ListItemIcon>
                <ListItemText>Cut</ListItemText>
              </MenuItem>

              <MenuItem>
                <ListItemIcon><ContentCopy fontSize="small" /></ListItemIcon>
                <ListItemText>Copy</ListItemText>
              </MenuItem>

              <MenuItem>
                <ListItemIcon><ContentPaste fontSize="small" /></ListItemIcon>
                <ListItemText>Paste</ListItemText>
              </MenuItem>

              <Divider />

              <MenuItem>
                <ListItemIcon>
                  <Cloud fontSize="small" />
                </ListItemIcon>
                <ListItemText>Archive this column</ListItemText>
              </MenuItem>
              <MenuItem
                sx={{
                  '&:hover': {
                    color: 'warning.dark',
                    '& .delete-forever-icon': { color: 'warning.dark' }
                  }
                }}
                onClick={handleDeleteColumn}
              >
                <ListItemIcon>
                  <DeleteIcon className='delete-forever-icon' fontSize="small" />
                </ListItemIcon>
                <ListItemText>Delete this column</ListItemText>
              </MenuItem>
            </Menu>
          </Box>
        </Box>
        {/* Column Content */}
        <ListCards cards={orderedCards} />
        {/* Column Footer */}
        <Box sx={{
          height: (theme) => theme.trelloCustom.columnFooterHeight,
          p: 2
        }}
        >
          {
            !openNewCardForm
              ?
              <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', height: '100%' }}>
                <Button size="small" startIcon={<AddCardIcon />} onClick={toggleOpenNewCardForm}>
                  Add new card
                </Button>
                <Tooltip title="Drag to move">
                  <DragHandleIcon sx={{ cursor: 'grab' }} />
                </Tooltip>
              </Box>
              :
              <Box sx={{ height: '100%', display: 'flex', alignItems: 'center', gap: 1 }}>
                <TextField
                  label='Enter card title...'
                  type='text'
                  size='small'
                  variant='outlined'
                  autoFocus
                  autoComplete='off'
                  data-no-dnd='true'
                  value={newCardTitle}
                  onChange={(e) => setNewCardTitle(e.target.value)}
                  sx={{
                    '& label': { color: 'text.primary' },
                    '& input': {
                      color: mode === 'dark' ? 'white' : (theme => theme.palette.primary.main),
                      bgcolor: mode === 'dark' ? '#333643' : 'white'
                    },
                    '& label.Mui-focused': { color: (theme) => theme.palette.primary.main },
                    '& .MuiOutlinedInput-root': {
                      '& fieldset': { borderColor: (theme) => theme.palette.primary.main },
                      '&:hover fieldset': { borderColor: (theme) => theme.palette.primary.main },
                      '&.Mui-focused fieldset': { borderColor: (theme) => theme.palette.primary.main }
                    },
                    '& .MuiOutlinedInput-input': {
                      borderRadius: 1
                    }
                  }}
                />
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                  <Button
                    variant='contained'
                    color='success'
                    size='small'
                    data-no-dnd='true'
                    className='interceptor-loading'
                    sx={{
                      boxShadow: 'none',
                      border: '0.5px solid',
                      borderColor: (theme) => theme.palette.success.main,
                      '&:hover': {
                        bgcolor: (theme) => theme.palette.success.main
                      }

                    }}
                    onClick={addNewCard}
                  >
                    Add
                  </Button>
                  <CloseIcon
                    fontSize='small'
                    data-no-dnd='true'
                    sx={{
                      color: (theme) => theme.palette.warning.light,
                      cursor: 'pointer'
                    }}
                    onClick={toggleOpenNewCardForm} />
                </Box>
              </Box>
          }
        </Box>
      </Box>
    </div>
  )
}

export default Column