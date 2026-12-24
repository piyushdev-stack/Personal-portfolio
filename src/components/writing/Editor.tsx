'use client'

import { useActionState, useState } from 'react'
import { EditorContent, useEditor } from '@tiptap/react'
import StarterKit from '@tiptap/starter-kit'
import Link from 'next/link'
import { savePost } from '../../app/studio/actions'
import { parseRichText, plainText, type RichNode, type WritingPost } from '../../lib/writing'
import RichContent from './RichContent'

const emptyDocument: RichNode = { type: 'doc', content: [{ type: 'paragraph' }] }

export default function Editor({ kind, post, defaultName }: { kind: 'blog' | 'social'; post?: WritingPost; defaultName: string }) {
  const [state, action, pending] = useActionState(savePost.bind(null, post?.id ?? null), {})
  const [content, setContent] = useState<RichNode>(post?.body ?? emptyDocument)
  const [socialBody, setSocialBody] = useState(post?.kind === 'social' ? plainText(post.body) : '')
  const [preview, setPreview] = useState(false)
  const editor = useEditor({
    extensions: [StarterKit.configure({ heading: { levels: [2, 3] }, link: false, underline: false })],
    content: post?.body ?? emptyDocument,
    immediatelyRender: false,
    shouldRerenderOnTransaction: true,
    onUpdate: ({ editor: current }) => setContent(parseRichText(current.getJSON())),
    editorProps: { attributes: { class: 'writing-editor-area', 'aria-label': 'Article content' } },
  })

  const previewContent: RichNode = kind === 'social'
    ? { type: 'doc', content: [{ type: 'paragraph', content: socialBody ? [{ type: 'text', text: socialBody }] : [] }] }
    : content

  return (
    <form action={action} className="writing-form editor-form">
      <input type="hidden" name="kind" value={kind} />
      <label>Author name <input name="author_name" required maxLength={80} defaultValue={post?.author_name ?? defaultName} /></label>
      {kind === 'blog' && <>
        <label>Title <input name="title" required maxLength={160} defaultValue={post?.title} /></label>
        <label>Short description <textarea name="summary" maxLength={300} rows={2} defaultValue={post?.summary} /></label>
        <div>
          <span className="writing-label">Article</span>
          <div className="editor-toolbar" aria-label="Article formatting">
            <button type="button" aria-pressed={editor?.isActive('bold') ?? false} onClick={() => editor?.chain().focus().toggleBold().run()}><strong>Bold</strong></button>
            <button type="button" aria-pressed={editor?.isActive('italic') ?? false} onClick={() => editor?.chain().focus().toggleItalic().run()}><em>Italic</em></button>
            <button type="button" aria-pressed={editor?.isActive('heading', { level: 2 }) ?? false} onClick={() => editor?.chain().focus().toggleHeading({ level: 2 }).run()}>Heading</button>
            <button type="button" aria-pressed={editor?.isActive('heading', { level: 3 }) ?? false} onClick={() => editor?.chain().focus().toggleHeading({ level: 3 }).run()}>Subheading</button>
            <button type="button" aria-pressed={editor?.isActive('bulletList') ?? false} onClick={() => editor?.chain().focus().toggleBulletList().run()}>Bullets</button>
            <button type="button" aria-pressed={editor?.isActive('orderedList') ?? false} onClick={() => editor?.chain().focus().toggleOrderedList().run()}>Numbered list</button>
            <button type="button" aria-pressed={editor?.isActive('blockquote') ?? false} onClick={() => editor?.chain().focus().toggleBlockquote().run()}>Quote</button>
          </div>
          <EditorContent editor={editor} />
          <input type="hidden" name="body" value={JSON.stringify(content)} />
        </div>
      </>}
      {kind === 'social' && <>
        <label>Your update <textarea name="social_body" rows={8} maxLength={10000} value={socialBody} onChange={(event) => setSocialBody(event.target.value)} /></label>
        <label>Link (optional) <input name="link_url" type="url" maxLength={2048} defaultValue={post?.link_url ?? ''} placeholder="https://" /></label>
      </>}
      <label>Image (optional, up to 4 MB) <input name="image" type="file" accept="image/jpeg,image/png,image/webp,image/gif" /></label>
      {post?.image_path && <div><img className="editor-image" src={`/writing-image/${post.id}`} alt={post.image_alt} /><label className="writing-checkbox"><input type="checkbox" name="remove_image" /> Remove current image</label></div>}
      <label>Image description <input name="image_alt" maxLength={180} defaultValue={post?.image_alt} placeholder="Describe the image for readers" /></label>
      <p className="writing-hint">Add a description if you include an image.</p>
      <button className="writing-secondary" type="button" onClick={() => setPreview(!preview)} aria-expanded={preview}>{preview ? 'Hide preview' : 'Preview content'}</button>
      {preview && <div className="writing-preview"><h2>Content preview</h2><RichContent content={previewContent} /></div>}
      {state.error && <p className="writing-error" role="alert">{state.error}</p>}
      <div className="writing-form-actions">
        <button className="writing-button" type="submit" name="status" value="published" disabled={pending}>{pending ? 'Saving…' : 'Publish'}</button>
        <button className="writing-secondary" type="submit" name="status" value="draft" disabled={pending}>Save draft</button>
        <Link className="writing-cancel" href="/studio">Cancel</Link>
      </div>
    </form>
  )
}
