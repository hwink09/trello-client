export function retryAfterSeconds(header, now = Date.now()) {
  const value = header?.trim()
  if (!value) return null
  if (/^\d+$/.test(value)) {
    const seconds = Number(value)
    return Number.isSafeInteger(seconds * 1000) ? seconds : null
  }
  const date = /^[a-z]{3},/i.test(value) ? Date.parse(value) : NaN
  return Number.isFinite(date) ? Math.max(0, Math.ceil((date - now) / 1000)) : null
}

export function authRateLimitMessage(header) {
  const seconds = retryAfterSeconds(header)
  return seconds
    ? `Too many requests. Try again in ${seconds} seconds.`
    : 'Too many requests. Please wait before trying again.'
}
