import Link from 'next/link'
import { ArrowDownRight, ArrowUpRight, BookOpen, MessageCircle, Sparkles } from 'lucide-react'
import { createSupabaseClient, hasSupabaseConfig } from '../../lib/supabase'
import { formatDate, parsePost, plainText, type WritingPost } from '../../lib/writing'

const pageSize = 12

export const dynamic = 'force-dynamic'

export default async function BlogPage({ searchParams }: { searchParams: Promise<{ type?: string; page?: string }> }) {
  const params = await searchParams
  const kind = params.type === 'social' ? 'social' : 'blog'
  const requestedPage = Number(params.page)
  const page = Number.isSafeInteger(requestedPage) && requestedPage > 0 && requestedPage <= 1000 ? requestedPage : 1
  const offset = (page - 1) * pageSize
  const configured = hasSupabaseConfig()
  let posts: WritingPost[] = []
  let hasMore = false

  if (configured) {
    const supabase = await createSupabaseClient()
    const { data, error } = await supabase.from('writing_posts').select('*')
      .eq('status', 'published').eq('kind', kind)
      .order('published_at', { ascending: false }).range(offset, offset + pageSize)
    if (error) throw new Error(`Could not load writing: ${error.message}`)
    posts = (data ?? []).slice(0, pageSize).map(parsePost)
    hasMore = (data ?? []).length > pageSize
  }

  const pageLink = (target: number) => `/blog?type=${kind}&page=${target}`
  return (
    <section className={`route-page writing-page${kind === 'social' ? ' writing-page-social' : ''}`}>
      <header className="writing-hero">
        <div>
          <p className="writing-eyebrow"><span /> The writing desk</p>
          <h1>Ideas worth <em>sharing.</em></h1>
          <p className="writing-hero-copy">A little space for bigger thoughts, useful discoveries, and everything in between.</p>
        </div>
        <div className="writing-hero-mark" aria-hidden="true">
          <Sparkles size={24} />
          <span>THOUGHTS<br />IN MOTION</span>
          <ArrowDownRight size={25} />
        </div>
      </header>
      <nav className="writing-tabs" aria-label="Writing sections">
        <Link href="/blog" aria-current={kind === 'blog' ? 'page' : undefined}><BookOpen size={17} aria-hidden="true" /> Blogs</Link>
        <Link href="/blog?type=social" aria-current={kind === 'social' ? 'page' : undefined}><MessageCircle size={17} aria-hidden="true" /> Social posts</Link>
      </nav>
      <div className="writing-section-heading">
        <div>
          <p className="writing-eyebrow">{kind === 'blog' ? 'THE LONG READ' : 'THE SHORT VERSION'}</p>
          <h2>{kind === 'blog' ? 'Stories & ideas' : 'Notes & updates'}</h2>
        </div>
        <p>{kind === 'blog' ? 'Take your time. Stay curious.' : 'Quick thoughts, shared along the way.'}</p>
      </div>
      {!configured ? (
        <div className="writing-empty"><h2>Writing is being set up.</h2><p>The publishing database has not been configured yet.</p></div>
      ) : posts.length === 0 ? (
        <div className="writing-empty"><h2>Nothing here yet.</h2><p>{page > 1 ? 'There are no posts on this page.' : 'New posts will appear here when they are published.'}</p></div>
      ) : (
        <div className={kind === 'blog' ? 'writing-grid' : 'writing-feed'}>
          {posts.map((post) => (
            <article className={`writing-card writing-card-${post.kind}${post.image_path ? ' has-image' : ''}`} key={post.id}>
              {post.kind === 'blog' && post.image_path && <Link className="writing-cover-link" href={`/blog/${post.id}`} aria-label={`Read ${post.title}`}><img className="writing-cover" src={`/writing-image/${post.id}`} alt="" /></Link>}
              <div className="writing-card-body">
                {post.kind === 'blog' ? (
                  <>
                    <div className="writing-card-top"><span className="writing-tag">Article</span><ArrowUpRight size={18} aria-hidden="true" /></div>
                    <h3><Link href={`/blog/${post.id}`}>{post.title}</Link></h3>
                    <p className="writing-excerpt">{post.summary || plainText(post.body)}</p>
                    <div className="writing-card-footer">
                      <p className="writing-meta">{post.author_name}{post.published_at && <> <span>·</span> {formatDate(post.published_at)}</>}</p>
                      <Link className="writing-read" href={`/blog/${post.id}`}>Read article <ArrowUpRight size={16} aria-hidden="true" /></Link>
                    </div>
                  </>
                ) : (
                  <>
                    <div className="writing-author">
                      <span className="writing-avatar" aria-hidden="true">{Array.from(post.author_name.trim())[0]?.toUpperCase() || '?'}</span>
                      <div><strong>{post.author_name}</strong><p className="writing-meta">{post.published_at && formatDate(post.published_at)}</p></div>
                      <span className="writing-tag">Social post</span>
                    </div>
                    <p className="writing-excerpt">{post.summary || plainText(post.body)}</p>
                    {post.image_path && <Link href={`/blog/${post.id}`} aria-label={`View post by ${post.author_name}`}><img className="writing-social-image" src={`/writing-image/${post.id}`} alt="" /></Link>}
                    <div className="writing-card-footer"><Link className="writing-read" href={`/blog/${post.id}`}>View post <ArrowUpRight size={16} aria-hidden="true" /></Link></div>
                  </>
                )}
              </div>
            </article>
          ))}
        </div>
      )}
      {configured && (page > 1 || hasMore) && (
        <nav className="writing-pagination" aria-label="Writing pages">
          {page > 1 && <Link href={pageLink(page - 1)}>← Previous</Link>}
          {hasMore && <Link href={pageLink(page + 1)}>Next →</Link>}
        </nav>
      )}
    </section>
  )
}
