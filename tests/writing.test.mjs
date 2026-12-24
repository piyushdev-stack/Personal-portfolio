import assert from 'node:assert/strict'
import test from 'node:test'
import { parseRichText, plainText, safeLink } from '../src/lib/writing.ts'

test('preserves supported rich text while rejecting unsupported nodes', () => {
  const content = parseRichText({
    type: 'doc',
    content: [{ type: 'paragraph', content: [{ type: 'text', text: 'Hello', marks: [{ type: 'bold' }] }] }],
  })
  assert.equal(plainText(content), 'Hello')
  assert.throws(() => parseRichText({ type: 'doc', content: [{ type: 'script' }] }))
})

test('rejects deeply nested documents', () => {
  let node = { type: 'paragraph' }
  for (let i = 0; i < 13; i++) node = { type: 'blockquote', content: [node] }
  assert.throws(() => parseRichText({ type: 'doc', content: [node] }), /too complex/)
})

test('only accepts HTTP and HTTPS external links', () => {
  assert.equal(safeLink('https://example.com/a'), 'https://example.com/a')
  assert.equal(safeLink('javascript:alert(1)'), null)
  assert.equal(safeLink('not a link'), null)
})
