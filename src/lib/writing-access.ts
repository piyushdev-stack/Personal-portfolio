import { createSupabaseClient } from './supabase'

export async function getWritingAccess(canWriteCookies = false) {
  const supabase = await createSupabaseClient(canWriteCookies)
  const { data: { user }, error } = await supabase.auth.getUser()
  if (error && error.name !== 'AuthSessionMissingError') throw new Error(`Could not verify sign-in: ${error.message}`)
  if (!user?.email) return { supabase, user: null, role: null }

  const { data: member, error: memberError } = await supabase
    .from('writing_members').select('role').eq('email', user.email.toLowerCase()).maybeSingle()
  if (memberError) throw new Error(`Could not check contributor access: ${memberError.message}`)
  const role = member?.role === 'owner' || member?.role === 'contributor' ? member.role : null
  return { supabase, user, role }
}
