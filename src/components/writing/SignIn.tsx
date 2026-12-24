'use client'

import { useActionState } from 'react'
import { sendSignInLink } from '../../app/studio/auth-actions'

export default function SignIn({ linkFailed }: { linkFailed: boolean }) {
  const [state, action, sending] = useActionState(sendSignInLink, {})

  return (
    <div className="studio-signin">
      <h2>Sign in to the studio</h2>
      <p>Use your approved email address. Open the sign-in link in this same browser.</p>
      {linkFailed && <p className="writing-error" role="alert">This sign-in link is invalid or expired. Request a new one and open it in this browser.</p>}
      <form action={action} className="writing-form">
        <label>Email <input name="email" type="email" autoComplete="email" required defaultValue={state.email} /></label>
        <button className="writing-button" disabled={sending}>{sending ? 'Sending…' : 'Send sign-in link'}</button>
        {state.error && <p className="writing-error" role="alert">{state.error}</p>}
        {state.message && <p role="status">{state.message}</p>}
      </form>
    </div>
  )
}
