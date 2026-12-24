import { z } from 'zod'

export type RichNode = {
  type: 'doc' | 'paragraph' | 'text' | 'heading' | 'bulletList' | 'orderedList' | 'listItem' | 'blockquote' | 'hardBreak' | 'horizontalRule' | 'codeBlock'
  text?: string
  attrs?: { level?: number; start?: number }
  marks?: { type: 'bold' | 'italic' | 'strike' | 'code' }[]
  content?: RichNode[]
}

const nodeSchema: z.ZodType<RichNode> = z.lazy(() => z.object({
  type: z.enum(['doc', 'paragraph', 'text', 'heading', 'bulletList', 'orderedList', 'listItem', 'blockquote', 'hardBreak', 'horizontalRule', 'codeBlock']),
  text: z.string().max(50000).optional(),
  attrs: z.object({ level: z.number().int().min(2).max(3).optional(), start: z.number().int().min(1).max(10000).optional() }).optional(),
  marks: z.array(z.object({ type: z.enum(['bold', 'italic', 'strike', 'code']) })).max(4).optional(),
  content: z.array(nodeSchema).max(1000).optional(),
}))

export const richTextSchema = nodeSchema.refine((node) => node.type === 'doc', 'Invalid document')
export const uuidSchema = z.uuid()

export function parseRichText(value: unknown): RichNode {
  const pending: { value: unknown; depth: number }[] = [{ value, depth: 0 }]
  let count = 0
  while (pending.length) {
    const item = pending.pop()
    if (!item) break
    if (++count > 2000 || item.depth > 12 || typeof item.value !== 'object' || item.value === null) {
      throw new Error('The document is too complex or invalid.')
    }
    if ('content' in item.value && Array.isArray(item.value.content)) {
      item.value.content.forEach((child: unknown) => pending.push({ value: child, depth: item.depth + 1 }))
    }
  }
  return richTextSchema.parse(value)
}

const postSchema = z.object({
  id: uuidSchema,
  author_id: uuidSchema,
  author_name: z.string(),
  kind: z.enum(['blog', 'social']),
  status: z.enum(['draft', 'published']),
  title: z.string(),
  summary: z.string(),
  body: z.unknown(),
  link_url: z.string().nullable(),
  image_path: z.string().nullable(),
  image_alt: z.string(),
  created_at: z.iso.datetime({ offset: true }),
  updated_at: z.iso.datetime({ offset: true }),
  published_at: z.iso.datetime({ offset: true }).nullable(),
})

export type WritingPost = Omit<z.infer<typeof postSchema>, 'body'> & { body: RichNode }

export function parsePost(value: unknown): WritingPost {
  const post = postSchema.parse(value)
  return { ...post, body: parseRichText(post.body) }
}

export function safeLink(value: string) {
  try {
    const url = new URL(value)
    return url.protocol === 'https:' || url.protocol === 'http:' ? url.href : null
  } catch {
    return null
  }
}

export function plainText(node: RichNode): string {
  return [node.text ?? '', ...(node.content ?? []).map(plainText)].filter(Boolean).join(' ')
}

export function formatDate(value: string) {
  return new Intl.DateTimeFormat('en', { dateStyle: 'medium', timeZone: 'UTC' }).format(new Date(value))
}
