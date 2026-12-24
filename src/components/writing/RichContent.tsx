import type { ReactNode } from 'react'
import type { RichNode } from '../../lib/writing'

function renderNode(node: RichNode, key: string): ReactNode {
  const children = node.content?.map((child, index) => renderNode(child, `${key}-${index}`))
  if (node.type === 'text') {
    let text: ReactNode = node.text ?? ''
    for (const mark of node.marks ?? []) {
      if (mark.type === 'bold') text = <strong>{text}</strong>
      if (mark.type === 'italic') text = <em>{text}</em>
      if (mark.type === 'strike') text = <s>{text}</s>
      if (mark.type === 'code') text = <code>{text}</code>
    }
    return <span key={key}>{text}</span>
  }
  switch (node.type) {
    case 'doc': return <div key={key}>{children}</div>
    case 'paragraph': return <p key={key}>{children}</p>
    case 'heading': return node.attrs?.level === 3 ? <h3 key={key}>{children}</h3> : <h2 key={key}>{children}</h2>
    case 'bulletList': return <ul key={key}>{children}</ul>
    case 'orderedList': return <ol key={key} start={node.attrs?.start}>{children}</ol>
    case 'listItem': return <li key={key}>{children}</li>
    case 'blockquote': return <blockquote key={key}>{children}</blockquote>
    case 'hardBreak': return <br key={key} />
    case 'horizontalRule': return <hr key={key} />
    case 'codeBlock': return <pre key={key}><code>{children}</code></pre>
  }
}

export default function RichContent({ content }: { content: RichNode }) {
  return <div className="writing-content">{renderNode(content, 'root')}</div>
}
