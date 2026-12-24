import { createSupabaseClient, hasSupabaseConfig } from '../../../lib/supabase'
import { uuidSchema } from '../../../lib/writing'

export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  if (!uuidSchema.safeParse(id).success) return new Response('Not found', { status: 404 })
  if (!hasSupabaseConfig()) return new Response('Writing is not configured', { status: 503 })
  const supabase = await createSupabaseClient(true)
  const { data: post, error } = await supabase.from('writing_posts').select('image_path').eq('id', id).maybeSingle()
  if (error) return new Response('Could not load image', { status: 500 })
  if (!post?.image_path) return new Response('Not found', { status: 404 })
  const { data, error: imageError } = await supabase.storage.from('writing-images').download(post.image_path)
  if (imageError || !data) return new Response('Could not load image', { status: 500 })
  return new Response(data, { headers: { 'Content-Type': data.type, 'Cache-Control': 'private, no-store', 'X-Content-Type-Options': 'nosniff' } })
}
