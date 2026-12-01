import { useCallback, useEffect, useRef, useState } from 'react'
import TextField from '@mui/material/TextField'
import Autocomplete from '@mui/material/Autocomplete'
import CircularProgress from '@mui/material/CircularProgress'
import InputAdornment from '@mui/material/InputAdornment'
import SearchIcon from '@mui/icons-material/Search'
import { fetchBoardsAPI } from '~/apis'
import { createSearchParams, useNavigate } from 'react-router-dom'
import { useDebounceFn } from '~/customHooks/useDebounceFn'

function AutoCompleteSearchBoard() {
  const navigate = useNavigate()

  const [open, setOpen] = useState(false)
  const [boards, setBoards] = useState(null)
  const [loading, setLoading] = useState(false)
  const requestRef = useRef(null)

  const searchBoards = useCallback(async (value) => {
    const request = new AbortController()
    requestRef.current = request
    const searchPath = `?${createSearchParams({ 'q[title]': value })}`
    setLoading(true)
    try {
      const result = await fetchBoardsAPI(searchPath, { signal: request.signal })
      if (!request.signal.aborted) setBoards(result.boards ?? [])
    } catch {
      // Axios already reports request errors.
    } finally {
      if (!request.signal.aborted) setLoading(false)
    }
  }, [])
  const debouncedSearch = useDebounceFn(searchBoards, 1000)

  useEffect(() => () => requestRef.current?.abort(), [])

  const cancelSearch = () => {
    debouncedSearch.cancel()
    requestRef.current?.abort()
    setLoading(false)
  }

  const handleInputChange = (_event, value, reason) => {
    if (reason === 'input' || reason === 'clear') {
      cancelSearch()
      if (value) debouncedSearch(value)
      else setBoards(null)
    }
  }

  const handleClose = () => {
    cancelSearch()
    setOpen(false)
    setBoards(null)
  }

  const handleSelectedBoard = (_event, board) => {
    if (board) navigate(`/boards/${board._id}`)
  }

  return (
    <Autocomplete
      sx={{ width: 220 }}
      id="asynchronous-search-board"
      noOptionsText={!boards ? 'Type to search board...' : 'No board found!'}

      open={open}
      onOpen={() => setOpen(true)}
      onClose={handleClose}

      getOptionKey={(board) => board._id}
      getOptionLabel={(board) => board.title}

      options={boards || []}

      isOptionEqualToValue={(option, value) => option._id === value._id}

      loading={loading}

      onInputChange={handleInputChange}

      onChange={handleSelectedBoard}

      renderInput={(params) => (
        <TextField
          {...params}
          label="Type to search..."
          size="small"
          slotProps={{
            ...params.slotProps,
            input: {
              ...params.slotProps.input,
              startAdornment: (
                <InputAdornment position="start">
                  <SearchIcon sx={{ color: 'white' }} />
                </InputAdornment>
              ),
              endAdornment: (
                <>
                  {loading ? <CircularProgress sx={{ color: 'white' }} size={20} /> : null}
                  {params.slotProps.input.endAdornment}
                </>
              ),
            },
          }}
          sx={{
            '& label': { color: 'white' },
            '& input': { color: 'white' },
            '& label.Mui-focused': { color: 'white' },
            '& .MuiOutlinedInput-root': {
              '& fieldset': { borderColor: 'white' },
              '&:hover fieldset': { borderColor: 'white' },
              '&.Mui-focused fieldset': { borderColor: 'white' },
            },
            '.MuiSvgIcon-root': { color: 'white' },
          }}
        />
      )}
    />
  )
}

export default AutoCompleteSearchBoard
