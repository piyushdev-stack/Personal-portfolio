import { NextResponse } from 'next/server'
import { createSupabaseClient } from '../../../lib/supabase'

export async function GET(request: Request) {
  const url = new URL(request.url)
  const code = url.searchParams.get('code')
  if (code) {
    const supabase = await createSupabaseClient(true)
    const { error } = await supabase.auth.exchangeCodeForSession(code)
    if (!error) return NextResponse.redirect(new URL('/studio', url.origin))
    console.error('Could not complete studio sign-in:', error.message)
  }
  return NextResponse.redirect(new URL('/studio?auth_error=link', url.origin))
}
