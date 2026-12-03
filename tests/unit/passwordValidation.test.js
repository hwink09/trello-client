import { expect, test } from 'vitest'
import { PASSWORD_RULE, validateNewPassword } from '~/utils/validators'

test('new passwords share the 72-byte boundary in the browser', () => {
  const ascii = 'Aa0' + 'x'.repeat(69)
  const unicode = 'Aa0x' + '\u{1f680}'.repeat(17)
  for (const value of [ascii, unicode]) {
    expect(validateNewPassword(value)).toBe(true)
  }
  for (const value of [ascii + 'x', unicode + 'x', 'Example123\ud800']) {
    expect(typeof validateNewPassword(value)).toBe('string')
  }
  expect(PASSWORD_RULE.test(unicode + 'x')).toBe(true)
})
