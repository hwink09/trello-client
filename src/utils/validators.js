// Một vài biểu thức chính quy - Regular Expression và custom message.
// Về Regular Expression khá hại não: https://viblo.asia/p/hoc-regular-expression-va-cuoc-doi-ban-se-bot-kho-updated-v22-Az45bnoO5xY
export const FIELD_REQUIRED_MESSAGE = 'This field is required.'
export const EMAIL_RULE = /^\S+@\S+\.\S+$/
export const EMAIL_RULE_MESSAGE = 'Email is invalid. (example@hwinkdev.com)'
export const PASSWORD_RULE = /^(?=.*[a-zA-Z])(?=.*\d)[A-Za-z\d\W]{8,256}$/
export const PASSWORD_RULE_MESSAGE =
  'Password must include at least 1 letter, a number, and at least 8 characters.'

// Existing passwords must remain usable for login and password changes.
export const validateNewPassword = (value) => {
  if (!PASSWORD_RULE.test(value)) return PASSWORD_RULE_MESSAGE
  if (/[\uD800-\uDFFF]/u.test(value)) return 'Password contains invalid Unicode.'
  return new TextEncoder().encode(value).length <= 72 || 'Password must be 72 UTF-8 bytes or fewer.'
}

const LIMIT_COMMON_FILE_SIZE = 10 * 1024 * 1024 // 10 MiB
const ALLOW_COMMON_FILE_TYPES = ['image/jpg', 'image/jpeg', 'image/png']
export const IMAGE_FILE_ACCEPT = ALLOW_COMMON_FILE_TYPES.join(',')
export const IMAGE_UPLOAD_HINT = 'JPEG or PNG, up to 10 MiB'

export const singleFileValidator = (file) => {
  if (!file || !file.name || !file.size) {
    return 'Choose a non-empty image.'
  }
  if (file.size > LIMIT_COMMON_FILE_SIZE) {
    return 'Image exceeds the 10 MiB limit.'
  }
  if (!ALLOW_COMMON_FILE_TYPES.includes(file.type)) {
    return 'Choose a JPEG or PNG image.'
  }
  return null
}
