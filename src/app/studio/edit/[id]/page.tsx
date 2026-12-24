import { notFound, redirect } from 'next/navigation'
import PageIntro from '../../../../components/PageIntro'
import Editor from '../../../../components/writing/Editor'
import { getWritingAccess } from '../../../../lib/writing-access'
import { parsePost, uuidSchema } from '../../../../lib/writing'

export default async function EditPost({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  if (!uuidSchema.safeParse(id).success) notFound()
  const { supabase, user, role } = await getWritingAccess()
  if (!user || !role) redirect('/studio')
  const { data, error } = await supabase.from('writing_posts').select('*').eq('id', id).maybeSingle()
  if (error) throw new Error(`Could not load the post: ${error.message}`)
  if (!data || (role !== 'owner' && data.author_id !== user.id)) notFound()
  const post = parsePost(data)
  return <section className="route-page studio-page"><PageIntro index="✦" eyebrow="Studio" title={post.kind === 'blog' ? 'Edit your blog.' : 'Edit your update.'} /><Editor kind={post.kind} post={post} defaultName="" /></section>
}
