'use server'

import { redirect } from 'next/navigation'
import { z } from 'zod'
import { createSupabaseClient } from '../../lib/supabase'

export type AuthState = { error?: string; message?: string; email?: string }

export async function sendSignInLink(_state: AuthState, formData: FormData): Promise<AuthState> {
  const email = z.email().safeParse(String(formData.get('email') ?? '').trim().toLowerCase())
  if (!email.success) return { error: 'Enter a valid email address.' }
  const siteUrl = process.env.SITE_URL ?? (process.env.NODE_ENV === 'development' ? 'http://localhost:3000' : '')
  if (!siteUrl) return { error: 'The site URL is not configured. See the project README.' }
  let redirectTo: string
  try {
    const url = new URL(siteUrl)
    if (url.protocol !== 'https:' && !(url.protocol === 'http:' && url.hostname === 'localhost')) {
      return { error: 'The configured site URL must use HTTPS, except for localhost.' }
    }
    redirectTo = new URL('/auth/callback', url).toString()
  } catch {
    return { error: 'The configured site URL is invalid.' }
  }
  const supabase = await createSupabaseClient(true)
  const { error } = await supabase.auth.signInWithOtp({
    email: email.data,
    options: { emailRedirectTo: redirectTo },
  })
  if (error) {
    console.error('Unable to send sign-in link:', error.message)
    return { error: 'Could not send a sign-in link. Check the email address and try again.' }
  }
  return { message: 'Check your email for a sign-in link. Open it in this same browser.', email: email.data }
}

export async function signOut() {
  const supabase = await createSupabaseClient(true)
  const { error } = await supabase.auth.signOut()
  if (error) throw new Error(`Could not sign out: ${error.message}`)
  redirect('/studio')
}
