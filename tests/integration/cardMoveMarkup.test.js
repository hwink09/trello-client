import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { Provider } from 'react-redux'
import { configureStore } from '@reduxjs/toolkit'
import { expect, test } from 'vitest'
import { activeBoardReducer } from '~/redux/activeBoard/activeBoardSlice'
import CardMove from '~/components/Modal/ActiveCard/CardMove'

test('the non-drag move control is a named native button that opens a dialog', () => {
  const store = configureStore({ reducer: { activeBoard: activeBoardReducer } })
  const card = { _id: 'fixture-card', boardId: 'fixture-board', columnId: 'fixture-column' }
  const markup = renderToStaticMarkup(
    createElement(Provider, { store }, createElement(CardMove, { card })),
  )
  const trigger = markup.match(/<button[^>]+aria-haspopup="dialog"[^>]*>.*?<\/button>/)?.[0]
  expect(trigger).toContain('type="button"')
  expect(trigger).toContain('Move card')
})
