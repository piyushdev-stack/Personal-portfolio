'use server'

import { redirect } from 'next/navigation'
import { z } from 'zod'
import { createSupabaseClient } from '../../lib/supabase'

export type AuthState = { phase?: 'email' | 'code'; error?: string; message?: string; email?: string }

export async function studioSignIn(_state: AuthState, formData: FormData): Promise<AuthState> {
  const intent = formData.get('intent')
  if (intent === 'reset') return {}
  if (intent !== 'send' && intent !== 'verify') return { error: 'Invalid sign-in request.' }

  const rawEmail = String(formData.get('email') ?? '').trim()
  const email = z.email().safeParse(rawEmail.toLowerCase())
  if (!email.success) {
    return {
      phase: intent === 'verify' ? 'code' : 'email',
      email: rawEmail,
      error: 'Enter a valid email address.',
    }
  }

  const supabase = await createSupabaseClient(true)
  if (intent === 'send') {
    const { error } = await supabase.auth.signInWithOtp({ email: email.data })
    if (error) {
      console.error('Unable to send studio sign-in code:', error.message)
      return {
        phase: _state.phase === 'code' ? 'code' : 'email',
        email: email.data,
        error: 'Could not send a sign-in code. Wait a moment and try again.',
      }
    }
    return {
      phase: 'code',
      email: email.data,
      message: `We sent a six-digit code to ${email.data}. Enter it here.`,
    }
  }

  const token = z.string().regex(/^\d{6}$/).safeParse(String(formData.get('token') ?? '').trim())
  if (!token.success) return { phase: 'code', email: email.data, error: 'Enter the six-digit code from your email.' }

  const { error } = await supabase.auth.verifyOtp({ email: email.data, token: token.data, type: 'email' })
  if (error) {
    console.error('Unable to verify studio sign-in code:', error.message)
    return { phase: 'code', email: email.data, error: 'That code is invalid or expired. Request a new code and try again.' }
  }
  redirect('/studio')
}

export async function signOut() {
  const supabase = await createSupabaseClient(true)
  const { error } = await supabase.auth.signOut()
  if (error) throw new Error(`Could not sign out: ${error.message}`)
  redirect('/studio')
}
