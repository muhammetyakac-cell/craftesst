import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'

export async function GET(request: NextRequest) {
  const { searchParams, origin } = new URL(request.url)
  const code = searchParams.get('code')
  const next = searchParams.get('next') ?? '/'

  if (code) {
    const supabase = await createClient()
    const { error } = await supabase.auth.exchangeCodeForSession(code)

    if (!error) {
      const { data: { user } } = await supabase.auth.getUser()

      if (user) {
        const { data: profile } = await supabase
          .from('profiles')
          .select('role')
          .eq('id', user.id)
          .single()

        const acceptLanguage = request.headers.get('accept-language') || 'tr'
        let userLocale = 'tr'
        if (acceptLanguage.includes('en')) userLocale = 'en'
        else if (acceptLanguage.includes('nl')) userLocale = 'nl'
        else if (acceptLanguage.includes('fr')) userLocale = 'fr'

        if (profile?.role === 'PROFESSIONAL') {
          return NextResponse.redirect(`${origin}/${userLocale}/feed`)
        }

        if (profile?.role === 'ADMIN') {
          return NextResponse.redirect(`${origin}/${userLocale}/admin`)
        }

        return NextResponse.redirect(`${origin}/${userLocale}/jobs`)
      }

      return NextResponse.redirect(`${origin}${next}`)
    }
  }

  return NextResponse.redirect(`${origin}/tr/login?error=auth_callback_error`)
}
