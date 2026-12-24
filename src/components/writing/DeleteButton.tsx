'use client'

import { deletePost } from '../../app/studio/actions'

export default function DeleteButton({ id }: { id: string }) {
  return (
    <form action={deletePost.bind(null, id)} onSubmit={(event) => {
      if (!window.confirm('Delete this post? This cannot be undone.')) event.preventDefault()
    }}>
      <button className="writing-delete">Delete</button>
    </form>
  )
}
