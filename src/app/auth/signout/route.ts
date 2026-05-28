'use server'

import { createServerClient } from '@supabase/ssr'
import { cookies } from 'next/headers'
import { redirect } from 'next/navigation'

export async function signOutStoreFront() {
  const cookieStore = await cookies()

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
    {
      cookies: {
        getAll() { return cookieStore.getAll() },
        setAll(cookiesToSet) {
          try {
            cookiesToSet.forEach(({ name, value, options }) =>
              cookieStore.set(name, value, options)
            )
          } catch {
            // Safe to ignore in Server Actions / Routes if headers are already sent
          }
        },
      },
      // CRUCIAL: You must match the exact cookie name prefix used at login 
      // so Supabase knows which cookies to clear!
      cookieOptions: {
        name: 'sb-storefront', 
      },
    }
  )

  // This will revoke the session in the Supabase backend 
  // AND trigger setAll() to delete the 'sb-adminadmin' cookies.
  await supabase.auth.signOut()

  redirect('/login')
}