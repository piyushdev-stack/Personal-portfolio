import { createServerClient } from '@supabase/ssr'
import { cookies } from 'next/headers'

export function hasSupabaseConfig() {
  return Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY)
}

export async function createSupabaseClient(canWriteCookies = false) {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY
  if (!url || !key) throw new Error('Supabase is not configured. See the project README.')

  const store = await cookies()
  return createServerClient(url, key, {
    cookies: {
      getAll: () => store.getAll(),
      setAll: (updates) => {
        if (!canWriteCookies) {
          throw new Error('The session must be refreshed before rendering. Please reload the page.')
        }
        updates.forEach(({ name, value, options }) => store.set(name, value, options))
      },
    },
  })
}
