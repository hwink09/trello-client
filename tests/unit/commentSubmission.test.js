import { expect, test, vi } from 'vitest'
import {
  isCommentSubmitKey,
  submitCardComment,
} from '~/components/Modal/ActiveCard/commentSubmission'

test('Enter submits while line breaks and IME composition remain available', () => {
  const enter = { key: 'Enter', nativeEvent: { isComposing: false } }
  expect(isCommentSubmitKey(enter)).toBe(true)
  expect(isCommentSubmitKey({ ...enter, shiftKey: true })).toBe(false)
  expect(isCommentSubmitKey({ ...enter, nativeEvent: { isComposing: true } })).toBe(false)
  expect(isCommentSubmitKey({ ...enter, key: 'Escape' })).toBe(false)
})

test('a pending comment posts once, retains its multiline draft on failure, and clears after retry', async () => {
  const input = { value: 'First line\nSecond line' }
  const busy = { current: false }
  const status = vi.fn()
  const first = Promise.withResolvers()
  const post = vi.fn().mockReturnValueOnce(first.promise).mockResolvedValueOnce({})
  const pending = submitCardComment(input, busy, post, status)
  await submitCardComment(input, busy, post, status)
  expect(status).toHaveBeenLastCalledWith('posting')
  expect(post).toHaveBeenCalledExactlyOnceWith({ content: 'First line\nSecond line' })
  first.reject(new Error('Fixture write failed'))
  await pending
  expect(input.value).toBe('First line\nSecond line')
  expect(status).toHaveBeenLastCalledWith('failed')
  await submitCardComment(input, busy, post, status)
  expect(post).toHaveBeenCalledTimes(2)
  expect(status).toHaveBeenLastCalledWith('ready')
  expect(input.value).toBe('')
})
