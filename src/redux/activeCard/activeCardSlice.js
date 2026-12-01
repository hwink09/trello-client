import { createSlice } from '@reduxjs/toolkit'

const activeCardSlice = createSlice({
  name: 'activeCard',
  initialState: { currentActiveCard: null },
  reducers: {
    openActiveCard: (state, { payload }) => {
      state.currentActiveCard = payload
    },
    clearAndHideCurrentActiveCard: (state) => {
      state.currentActiveCard = null
    },
    updateCurrentActiveCard: (state, { payload }) => {
      if (state.currentActiveCard?._id === payload._id) state.currentActiveCard = payload
    },
  },
})

export const { openActiveCard, clearAndHideCurrentActiveCard, updateCurrentActiveCard } =
  activeCardSlice.actions
export const selectCurrentActiveCard = (state) => state.activeCard.currentActiveCard
export const activeCardReducer = activeCardSlice.reducer
