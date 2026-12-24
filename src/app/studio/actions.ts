'use server'

import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'
import { z } from 'zod'
import { getWritingAccess } from '../../lib/writing-access'
import { parseRichText, plainText, safeLink, uuidSchema, type RichNode } from '../../lib/writing'

export type FormState = { error?: string; message?: string }

const fields = z.object({
  kind: z.enum(['blog', 'social']),
  author_name: z.string().trim().min(1).max(80),
  title: z.string().trim().max(160),
  summary: z.string().trim().max(300),
  link_url: z.string().trim().max(2048),
  image_alt: z.string().trim().max(180),
  status: z.enum(['draft', 'published']),
})

async function imageType(file: File) {
  const bytes = new Uint8Array(await file.slice(0, 12).arrayBuffer())
  if (file.type === 'image/jpeg' && bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) return 'jpg'
  if (file.type === 'image/png' && [137, 80, 78, 71, 13, 10, 26, 10].every((v, i) => bytes[i] === v)) return 'png'
  if (file.type === 'image/gif' && new TextDecoder().decode(bytes.slice(0, 6)).match(/^GIF8[79]a$/)) return 'gif'
  if (file.type === 'image/webp' && new TextDecoder().decode(bytes.slice(0, 4)) === 'RIFF' && new TextDecoder().decode(bytes.slice(8, 12)) === 'WEBP') return 'webp'
  return null
}

export async function savePost(id: string | null, _state: FormState, formData: FormData): Promise<FormState> {
  if (id && !uuidSchema.safeParse(id).success) return { error: 'Invalid post.' }
  const { supabase, user, role } = await getWritingAccess(true)
  if (!user || !role) return { error: 'You do not have permission to publish.' }

  const input = fields.safeParse({
    kind: formData.get('kind'),
    author_name: formData.get('author_name'),
    title: formData.get('title') ?? '',
    summary: formData.get('summary') ?? '',
    link_url: formData.get('link_url') ?? '',
    image_alt: formData.get('image_alt') ?? '',
    status: formData.get('status'),
  })
  if (!input.success) return { error: 'Check the required fields and their length limits.' }
  const { kind, author_name, title, summary, link_url, image_alt, status } = input.data
  if (kind === 'blog' && !title) return { error: 'Add a title for your blog.' }
  const link = link_url ? safeLink(link_url) : null
  if (link_url && !link) return { error: 'Links must start with http:// or https://.' }

  let body: RichNode
  if (kind === 'social') {
    const text = String(formData.get('social_body') ?? '').trim()
    if (text.length > 10000) return { error: 'Social posts must be 10,000 characters or fewer.' }
    body = { type: 'doc', content: [{ type: 'paragraph', content: text ? [{ type: 'text', text }] : [] }] }
  } else {
    const raw = String(formData.get('body') ?? '')
    if (raw.length > 90000) return { error: 'This article is too long.' }
    let parsed: unknown
    try {
      parsed = JSON.parse(raw)
    } catch {
      return { error: 'The article content is invalid. Please try again.' }
    }
    try {
      body = parseRichText(parsed)
    } catch {
      return { error: 'The article contains unsupported or overly complex content.' }
    }
  }
  if (status === 'published' && !plainText(body).trim()) return { error: 'Add some content before publishing.' }

  let existing: { author_id: string; image_path: string | null; published_at: string | null } | null = null
  if (id) {
    const { data, error } = await supabase.from('writing_posts').select('author_id, image_path, published_at').eq('id', id).maybeSingle()
    if (error) return { error: `Could not load the post: ${error.message}` }
    if (!data || (role !== 'owner' && data.author_id !== user.id)) return { error: 'You cannot edit this post.' }
    existing = data
  }

  const file = formData.get('image')
  const upload = file instanceof File && file.size > 0 ? file : null
  const removeImage = formData.get('remove_image') === 'on'
  if (upload && removeImage) return { error: 'Choose a new image or remove the current image, not both.' }
  if (upload && upload.size > 4 * 1024 * 1024) return { error: 'Images must be 4 MB or smaller.' }
  let extension: string | null = null
  if (upload) {
    extension = await imageType(upload)
    if (!extension) return { error: 'Choose a valid JPEG, PNG, GIF or WebP image.' }
  }
  let imagePath = removeImage ? null : existing?.image_path ?? null
  if ((upload || imagePath) && !image_alt) return { error: 'Describe the image for accessibility.' }

  let uploadedPath: string | null = null
  if (upload && extension) {
    uploadedPath = `${user.id}/${crypto.randomUUID()}.${extension}`
    const { error } = await supabase.storage.from('writing-images').upload(uploadedPath, upload, { contentType: upload.type })
    if (error) return { error: `Could not upload the image: ${error.message}` }
    imagePath = uploadedPath
  }

  const values = {
    kind, author_name, title, summary, body, link_url: link, image_path: imagePath,
    image_alt: imagePath ? image_alt : '',
    status, updated_at: new Date().toISOString(),
    published_at: status === 'published' ? existing?.published_at ?? new Date().toISOString() : null,
  }
  const query = id
    ? supabase.from('writing_posts').update(values).eq('id', id).select('id').maybeSingle()
    : supabase.from('writing_posts').insert({ ...values, author_id: user.id }).select('id').maybeSingle()
  const { data: saved, error: saveError } = await query
  if (saveError || !saved) {
    if (uploadedPath) {
      const { error: cleanupError } = await supabase.storage.from('writing-images').remove([uploadedPath])
      if (cleanupError) console.error('Could not clean up an unused upload:', cleanupError.message)
    }
    return { error: saveError ? `Could not save the post: ${saveError.message}` : 'The post could not be saved or you no longer have permission.' }
  }
  if (existing?.image_path && existing.image_path !== imagePath) {
    const { error } = await supabase.storage.from('writing-images').remove([existing.image_path])
    if (error) console.error('Could not remove the previous image:', error.message)
  }
  revalidatePath('/blog')
  revalidatePath(`/blog/${saved.id}`)
  redirect('/studio')
}

export async function deletePost(id: string) {
  if (!uuidSchema.safeParse(id).success) throw new Error('Invalid post.')
  const { supabase, user, role } = await getWritingAccess(true)
  if (!user || !role) throw new Error('You do not have permission to delete posts.')
  const { data: post, error: loadError } = await supabase.from('writing_posts').select('author_id, image_path').eq('id', id).maybeSingle()
  if (loadError) throw new Error(`Could not load the post: ${loadError.message}`)
  if (!post || (role !== 'owner' && post.author_id !== user.id)) throw new Error('You cannot delete this post.')
  const { data: deleted, error } = await supabase.from('writing_posts').delete().eq('id', id).select('id').maybeSingle()
  if (error || !deleted) throw new Error(error?.message ?? 'The post could not be deleted.')
  if (post.image_path) {
    const { error: imageError } = await supabase.storage.from('writing-images').remove([post.image_path])
    if (imageError) console.error('Could not remove the post image:', imageError.message)
  }
  revalidatePath('/blog')
  revalidatePath(`/blog/${id}`)
  revalidatePath('/studio')
}

export async function approveContributor(_state: FormState, formData: FormData): Promise<FormState> {
  const { supabase, role } = await getWritingAccess(true)
  if (role !== 'owner') return { error: 'Only the owner can approve contributors.' }
  const email = z.email().max(254).safeParse(String(formData.get('email') ?? '').trim().toLowerCase())
  if (!email.success) return { error: 'Enter a valid email address.' }
  const { error } = await supabase.from('writing_members').insert({ email: email.data, role: 'contributor' })
  if (error) return { error: error.code === '23505' ? 'This email is already approved.' : `Could not approve this contributor: ${error.message}` }
  revalidatePath('/studio')
  return { message: 'Contributor approved. Share the studio link so they can sign in.' }
}

export async function revokeContributor(formData: FormData) {
  const { supabase, role } = await getWritingAccess(true)
  if (role !== 'owner') throw new Error('Only the owner can revoke access.')
  const email = z.email().max(254).safeParse(String(formData.get('email') ?? '').trim().toLowerCase())
  if (!email.success) throw new Error('Invalid email address.')
  const { data, error } = await supabase.from('writing_members').delete()
    .eq('email', email.data).eq('role', 'contributor').select('email').maybeSingle()
  if (error || !data) throw new Error(error?.message ?? 'Could not revoke this contributor.')
  revalidatePath('/studio')
}
