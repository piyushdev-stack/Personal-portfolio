import { redirect } from 'next/navigation'
import PageIntro from '../../../components/PageIntro'
import Editor from '../../../components/writing/Editor'
import { hasSupabaseConfig } from '../../../lib/supabase'
import { getWritingAccess } from '../../../lib/writing-access'

export const dynamic = 'force-dynamic'

export default async function NewPost({ searchParams }: { searchParams: Promise<{ kind?: string }> }) {
  if (!hasSupabaseConfig()) redirect('/studio')
  const { user, role } = await getWritingAccess()
  if (!user || !role) redirect('/studio')
  const kind = (await searchParams).kind === 'social' ? 'social' : 'blog'
  return <section className="route-page studio-page"><PageIntro index="✦" eyebrow="Studio" title={kind === 'blog' ? 'Write a blog.' : 'Share an update.'} /><Editor kind={kind} defaultName="" /></section>
}
