'use client'

import { useActionState } from 'react'
import { approveContributor, revokeContributor } from '../../app/studio/actions'

export default function Members({ members }: { members: { email: string; role: string }[] }) {
  const [state, action, pending] = useActionState(approveContributor, {})
  return (
    <section className="studio-members">
      <h2>Contributors</h2>
      <p>Approve an email, then share the studio link with them. Revoked contributors can no longer edit or publish.</p>
      <form action={action} className="members-form">
        <label>Email <input type="email" name="email" maxLength={254} required /></label>
        <button className="writing-button" disabled={pending}>{pending ? 'Approving…' : 'Approve contributor'}</button>
      </form>
      {state.error && <p className="writing-error" role="alert">{state.error}</p>}
      {state.message && <p role="status">{state.message}</p>}
      <ul className="members-list">
        {members.map((member) => <li key={member.email}>
          <span>{member.email} <small>{member.role}</small></span>
          {member.role === 'contributor' && <form action={revokeContributor}><input type="hidden" name="email" value={member.email} /><button className="writing-secondary">Revoke</button></form>}
        </li>)}
      </ul>
    </section>
  )
}
