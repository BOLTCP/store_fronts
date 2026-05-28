'use server'

import { createServerClient } from '@supabase/ssr'
import { createClient } from '@supabase/supabase-js'
import { cookies } from 'next/headers'
import { redirect } from 'next/navigation'

export async function register(formData: FormData) {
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
          } catch {}
        },
      },
      cookieOptions: { name: 'sb-storefront' },
      auth: { persistSession: true },
    }
  )

  const email       = formData.get('email')         as string
  const password    = formData.get('password')      as string
  const name        = formData.get('name')          as string
  const surname     = formData.get('surname')       as string
  const phone       = formData.get('phone')         as string
  const storeName   = formData.get('store_name')    as string
  const bizName     = formData.get('business_name') as string
  const contact     = formData.get('contact')       as string
  const plan        = (formData.get('plan') ?? 'starter') as 'starter' | 'pro'

  const { data: authData, error: authError } = await supabase.auth.signUp({ email, password })

  if (authError) {
    redirect(`/register?error=${encodeURIComponent(authError.message)}`)
  }

  const userId = authData.user?.id
  if (!userId) {
    redirect(`/register?error=${encodeURIComponent('Registration failed — please try again.')}`)
  }

  const logIn = await supabase.auth.signInWithPassword({
    email: email,
    password: password,
  })

  console.log('logIn', logIn)
  
  if (logIn.error) {
    redirect(`/register?error=${encodeURIComponent(logIn.error.message)}`)
  }

  const admin = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
  )

  await admin.auth.setSession({
    access_token:  logIn.data.session!.access_token,
    refresh_token: logIn.data.session!.refresh_token,
  })

  const { error: profileError } = await admin.from('profiles').insert({
    uuid:         userId,
    name:         name,
    surname:      surname,
    phone_number: phone,
    password:     password,
    login_name:   email.split('@')[0].slice(0, 24),
    account_type: 'store_front_member',
  })

  if (profileError) {
    redirect(`/register?error=${encodeURIComponent(profileError.message)}`)
  }

  const sfUuid = crypto.randomUUID()

  const { error: sfError } = await admin
    .from('store_front')
    .insert({
      uuid:            sfUuid,
      store_name:      storeName,
      business_name:   bizName,
      contact,
      membership_type: plan,
    })

  if (sfError) {
    redirect(`/register?error=${encodeURIComponent(sfError.message)}`)
  }

  const { error: memberError } = await admin.from('storefront_members').insert({
    uuid:            userId,
    user_uuid:       userId,
    storefront_uuid: sfUuid,
    role_key:        'storefront_superadmin',
    is_active:       true,
  })

  if (memberError) {
    redirect(`/register?error=${encodeURIComponent(memberError.message)}`)
  }

  redirect('/dashboard')
}
