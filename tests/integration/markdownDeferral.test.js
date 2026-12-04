import { createElement } from 'react'
import { PassThrough } from 'node:stream'
import { renderToPipeableStream, renderToString } from 'react-dom/server'
import rehypeSanitize from 'rehype-sanitize'
import { expect, test, vi } from 'vitest'
import CardDescriptionMdEditor from '~/components/Modal/ActiveCard/CardDescriptionMdEditor'

const { loadEditor, renderPreview } = vi.hoisted(() => ({
  loadEditor: vi.fn(),
  renderPreview: vi.fn(() => null),
}))
vi.mock('@uiw/react-md-editor', () => {
  loadEditor()
  const Editor = () => null
  Editor.Markdown = renderPreview
  return { default: Editor }
})

test('an empty card description renders the Edit action without loading the Markdown package', () => {
  const html = renderToString(createElement(CardDescriptionMdEditor, { cardDescriptionProp: '' }))
  expect(html).toContain('Edit</button>')
  expect(html).not.toContain('Loading description')
  expect(loadEditor).not.toHaveBeenCalled()
})

test('a stored Markdown description loads the renderer with its sanitization plugin', async () => {
  const stream = new PassThrough()
  stream.resume()
  await new Promise((resolve, reject) => {
    const view = renderToPipeableStream(
      createElement(CardDescriptionMdEditor, { cardDescriptionProp: '**Fixture**' }),
      {
        onAllReady() {
          view.pipe(stream)
        },
        onError: reject,
      },
    )
    stream.on('end', resolve)
    stream.on('error', reject)
  })
  expect(loadEditor).toHaveBeenCalledOnce()
  expect(renderPreview.mock.calls[0][0]).toMatchObject({
    source: '**Fixture**',
    rehypePlugins: [rehypeSanitize],
  })
})
