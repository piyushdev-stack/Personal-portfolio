'use client'

import { useActionState } from 'react'
import { studioSignIn } from '../../app/studio/auth-actions'

export default function SignIn({ linkFailed }: { linkFailed: boolean }) {
  const [state, action, pending] = useActionState(studioSignIn, {})

  return (
    <div className="studio-signin">
      <h2>Sign in to the studio</h2>
      <p>Use your approved email address. We’ll send a six-digit code to enter here; you won’t need to open a link.</p>
      {linkFailed && <p className="writing-error" role="alert">That sign-in link could not be completed. Request a code below instead.</p>}
      {state.phase !== 'code' ? (
        <form action={action} className="writing-form">
          <input type="hidden" name="intent" value="send" />
          <label>Email <input name="email" type="email" autoComplete="email" required defaultValue={state.email} /></label>
          <button className="writing-button" disabled={pending}>{pending ? 'Sending…' : 'Send sign-in code'}</button>
          {state.error && <p className="writing-error" role="alert">{state.error}</p>}
        </form>
      ) : (
        <>
          <p role="status">{state.message ?? `Enter the newest code sent to ${state.email}.`}</p>
          <form action={action} className="writing-form">
            <input type="hidden" name="intent" value="verify" />
            <input type="hidden" name="email" value={state.email} />
            <label>Six-digit code <input name="token" type="text" inputMode="numeric" autoComplete="one-time-code" pattern="[0-9]{6}" maxLength={6} required /></label>
            <button className="writing-button" disabled={pending}>{pending ? 'Verifying…' : 'Verify code'}</button>
            {state.error && <p className="writing-error" role="alert">{state.error}</p>}
          </form>
          <div className="writing-form">
            <form action={action}>
              <input type="hidden" name="intent" value="send" />
              <input type="hidden" name="email" value={state.email} />
              <button className="writing-secondary" disabled={pending}>{pending ? 'Please wait…' : 'Send a new code'}</button>
            </form>
            <form action={action}>
              <input type="hidden" name="intent" value="reset" />
              <button className="writing-secondary" disabled={pending}>Use a different email</button>
            </form>
          </div>
        </>
      )}
    </div>
  )
}
