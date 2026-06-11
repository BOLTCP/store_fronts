'use server'

import { createServerClient } from '@supabase/ssr'
import { cookies } from 'next/headers'
import { redirect } from 'next/navigation'

export async function login(formData: FormData) {
  const cookieStore = await cookies()
  const email = formData.get('email') as string
  const password = formData.get('password') as string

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

          }
        },
      },
      cookieOptions: {
        name: 'sb-storefront', 
      },
      auth: {
        persistSession: true,
      },
    }
  )

  const user = await supabase.auth.signInWithPassword({ email, password })

  if (user.error) {
    console.error('Auth error:', user.error)
    throw new Error(user.error.message)
  }

  const profile = await supabase
    .from('profiles')
    .select('*')
    .eq('uuid', user.data.user?.id)
    .single()


  if (profile.error) {
    console.error('Profile fetch error:', profile.error)
    throw new Error('Profile not found')
  }

  const accountType = profile.data?.account_type

  if (accountType === 'store_front_member') {
    redirect('/dashboard')
  } else {
    redirect('/register')
  }

}