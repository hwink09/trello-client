import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { Provider } from 'react-redux'
import { configureStore } from '@reduxjs/toolkit'
import { getContrastRatio, ThemeProvider } from '@mui/material/styles'
import { expect, test, vi } from 'vitest'
import CardActivitySection from '~/components/Modal/ActiveCard/CardActivitySection'
import theme from '~/theme'

test('the rendered form has an explicit textarea label, a submit button and semantic empty-state text', () => {
  const store = configureStore({ reducer: { user: () => ({ sessionStatus: 'anonymous' }) } })
  const markup = renderToStaticMarkup(
    createElement(
      ThemeProvider,
      { theme },
      createElement(
        Provider,
        { store },
        createElement(CardActivitySection, { onAddCardComment: vi.fn() }),
      ),
    ),
  )
  const id = markup.match(/<label[^>]+for="([^"]+)"[^>]*>Write a comment/)?.[1]
  expect(id).toBeTruthy()
  expect(markup).toContain(`<textarea aria-invalid="false" id="${id}"`)
  const submitButton = markup.match(/<button[^>]+type="submit"[^>]*>(.*?)<\/button>/)?.[1]
  expect(submitButton).toContain('Post comment')
  expect(markup).toContain('No comments yet.')
  expect(markup).toContain('color:var(--mui-palette-text-primary)')
})

test('the card activity text token exceeds 4.5:1 over both declared dialog surfaces', () => {
  const light = theme.colorSchemes.light.palette.text.primary
  const dark = theme.colorSchemes.dark.palette.text.primary
  const [r, g, b, alpha] = light.match(/[\d.]+/g).map(Number)
  const blended = [r, g, b].map((component) => component * alpha + 255 * (1 - alpha))
  expect(getContrastRatio(`rgb(${blended.join(', ')})`, '#fff')).toBeGreaterThanOrEqual(4.5)
  expect(getContrastRatio(dark, '#1a2027')).toBeGreaterThanOrEqual(4.5)
})
