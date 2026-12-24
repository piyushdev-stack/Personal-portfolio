import Link from 'next/link'
import { notFound } from 'next/navigation'
import { ArrowLeft, ArrowUpRight, Sparkles } from 'lucide-react'
import RichContent from '../../../components/writing/RichContent'
import { createSupabaseClient } from '../../../lib/supabase'
import { formatDate, parsePost, safeLink, uuidSchema } from '../../../lib/writing'

export default async function WritingDetail({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  if (!uuidSchema.safeParse(id).success) notFound()
  const supabase = await createSupabaseClient()
  const { data, error } = await supabase.from('writing_posts').select('*')
    .eq('id', id).eq('status', 'published').maybeSingle()
  if (error) throw new Error(`Could not load this post: ${error.message}`)
  if (!data) notFound()
  const post = parsePost(data)
  const link = post.link_url && safeLink(post.link_url)
  return (
    <article className={`route-page writing-detail writing-detail-${post.kind}`}>
      <Link className="writing-back" href={`/blog${post.kind === 'social' ? '?type=social' : ''}`}><ArrowLeft size={16} aria-hidden="true" /> Back to {post.kind === 'blog' ? 'blogs' : 'social posts'}</Link>
      <header className="writing-detail-header">
        <div className="writing-detail-label">
          <p className="writing-kicker">{post.kind === 'blog' ? 'From the writing desk / Article' : 'From the writing desk / Social post'}</p>
          {post.kind === 'blog' && <Sparkles size={20} aria-hidden="true" />}
        </div>
        <h1>{post.kind === 'blog' ? post.title : 'A note, shared.'}</h1>
        {post.kind === 'blog' && post.summary.trim() && <p className="writing-detail-summary">{post.summary}</p>}
        <div className="writing-author">
          <span className="writing-avatar" aria-hidden="true">{Array.from(post.author_name.trim())[0]?.toUpperCase() || '?'}</span>
          <div><strong>{post.author_name}</strong><p className="writing-meta">{post.published_at && formatDate(post.published_at)}</p></div>
        </div>
      </header>
      <div className="writing-detail-body">
        {post.image_path && <img className="writing-detail-image" src={`/writing-image/${post.id}`} alt={post.image_alt} />}
        <div className="writing-article-copy">
          <RichContent content={post.body} />
          {link && <p><a className="writing-read" href={link} target="_blank" rel="noopener noreferrer">Visit link <ArrowUpRight size={16} aria-hidden="true" /></a></p>}
        </div>
        {post.kind === 'blog' && <div className="writing-article-end"><span>Thanks for reading</span><Link href="/blog">Explore more articles <ArrowUpRight size={16} aria-hidden="true" /></Link></div>}
      </div>
    </article>
  )
}
