import { expect, test } from 'vitest'
import { authRateLimitMessage, retryAfterSeconds } from '~/utils/retryAfter'
import { singleFileValidator } from '~/utils/validators'

test('uses the exposed Retry-After value and tolerates older servers with no visible header', () => {
  const now = Date.UTC(2026, 0, 1)
  expect(retryAfterSeconds('125', now)).toBe(125)
  expect(retryAfterSeconds(new Date(now + 1500).toUTCString(), now)).toBe(1)
  expect(retryAfterSeconds('1.5', now)).toBeNull()
  expect(retryAfterSeconds(undefined, now)).toBeNull()
  expect(authRateLimitMessage('125')).toContain('125 seconds')
  expect(authRateLimitMessage(undefined)).toContain('Please wait')
})

test('upload picker validation accepts the API size boundary and explains rejected files', () => {
  const image = { name: 'fixture.png', size: 10 * 1024 * 1024, type: 'image/png' }
  expect(singleFileValidator(image)).toBeNull()
  expect(singleFileValidator({ ...image, size: image.size + 1 })).toContain('10 MiB')
  expect(singleFileValidator({ ...image, type: 'image/gif' })).toContain('JPEG or PNG')
  expect(singleFileValidator({ ...image, size: 0 })).toContain('non-empty')
})
