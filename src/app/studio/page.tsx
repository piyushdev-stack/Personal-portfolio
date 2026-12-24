import Link from 'next/link'
import PageIntro from '../../components/PageIntro'
import DeleteButton from '../../components/writing/DeleteButton'
import Members from '../../components/writing/Members'
import SignIn from '../../components/writing/SignIn'
import { hasSupabaseConfig } from '../../lib/supabase'
import { getWritingAccess } from '../../lib/writing-access'
import { formatDate, parsePost } from '../../lib/writing'
import { signOut } from './auth-actions'

export const dynamic = 'force-dynamic'

export default async function StudioPage({ searchParams }: { searchParams: Promise<{ auth_error?: string }> }) {
  if (!hasSupabaseConfig()) {
    return <section className="route-page"><PageIntro index="✦" eyebrow="Studio" title="Your writing studio." /><div className="writing-empty"><h2>Setup required</h2><p>Configure Supabase using the instructions in the project README.</p></div></section>
  }
  const { supabase, user, role } = await getWritingAccess()
  if (!user) return <section className="route-page studio-page"><PageIntro index="✦" eyebrow="Studio" title="Your writing studio." /><SignIn linkFailed={(await searchParams).auth_error === 'link'} /></section>
  if (!role) return <section className="route-page studio-page"><PageIntro index="✦" eyebrow="Studio" title="Access not yet approved." /><div className="writing-empty"><p>Ask the portfolio owner to approve your email address.</p><form action={signOut}><button className="writing-secondary">Sign out</button></form></div></section>

  let query = supabase.from('writing_posts').select('*').order('updated_at', { ascending: false })
  if (role !== 'owner') query = query.eq('author_id', user.id)
  const { data, error } = await query
  if (error) throw new Error(`Could not load studio posts: ${error.message}`)
  const posts = (data ?? []).map(parsePost)
  let members: { email: string; role: string }[] = []
  if (role === 'owner') {
    const result = await supabase.from('writing_members').select('email, role').order('created_at')
    if (result.error) throw new Error(`Could not load contributors: ${result.error.message}`)
    members = result.data ?? []
  }
  return (
    <section className="route-page studio-page">
      <div className="studio-header">
        <PageIntro index="✦" eyebrow="Studio" title="Your writing studio." />
        <form action={signOut}><button className="writing-secondary">Sign out</button></form>
      </div>
      <div className="studio-actions">
        <Link className="writing-button" href="/studio/new?kind=blog">+ New blog</Link>
        <Link className="writing-secondary" href="/studio/new?kind=social">+ New social post</Link>
      </div>
      {(['draft', 'published'] as const).map((status) => {
        const group = posts.filter((post) => post.status === status)
        return <section className="studio-posts" key={status}>
          <h2>{status === 'draft' ? 'Drafts' : 'Published'}</h2>
          {group.length === 0 ? <p className="writing-hint">No {status} posts yet.</p> : <ul>
            {group.map((post) => <li key={post.id}>
              <div><strong>{post.title || 'Social post'}</strong><p>{post.kind === 'blog' ? 'Blog' : 'Social post'} · {post.author_name} · Updated {formatDate(post.updated_at)}</p></div>
              <div className="studio-post-actions"><Link href={`/studio/edit/${post.id}`}>Edit</Link>{post.status === 'published' && <Link href={`/blog/${post.id}`}>View</Link>}<DeleteButton id={post.id} /></div>
            </li>)}
          </ul>}
        </section>
      })}
      {role === 'owner' && <Members members={members} />}
    </section>
  )
}
