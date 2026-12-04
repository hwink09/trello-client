export function isCommentSubmitKey(event) {
  return event.key === 'Enter' && !event.shiftKey && !event.nativeEvent.isComposing
}

export async function submitCardComment(input, pending, post, setStatus) {
  const draft = input.value
  const content = draft.trim()
  if (!content || pending.current) return

  pending.current = true
  setStatus('posting')
  try {
    await post({ content })
    if (input.value === draft) input.value = ''
    setStatus('ready')
  } catch {
    setStatus('failed')
  } finally {
    pending.current = false
  }
}
