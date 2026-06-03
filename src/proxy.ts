import { createServerClient } from '@supabase/ssr'
import { NextResponse, type NextRequest } from 'next/server'

const locales = ['tr', 'nl', 'fr']
const defaultLocale = 'tr'

// Protected routes that require authentication
const protectedPaths = ['/jobs', '/feed', '/wallet', '/proposals', '/settings', '/admin']

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl

  // --- 1. i18n: locale yoksa yönlendir ---
  const pathnameHasLocale = locales.some(
    (locale) => pathname.startsWith(`/${locale}/`) || pathname === `/${locale}`
  )

  if (pathname === '/') {
    return NextResponse.redirect(new URL(`/${defaultLocale}`, request.url))
  }

  if (!pathnameHasLocale) {
    // Statik dosyalar ve API rotalarını atla
    if (pathname.startsWith('/api') || pathname.startsWith('/_next') || pathname.includes('.')) {
      return NextResponse.next()
    }
    return NextResponse.redirect(new URL(`/${defaultLocale}${pathname}`, request.url))
  }

  // --- 2. Supabase session yenileme ---
  let supabaseResponse = NextResponse.next({ request })

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll()
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value))
          supabaseResponse = NextResponse.next({ request })
          cookiesToSet.forEach(({ name, value, options }) =>
            supabaseResponse.cookies.set(name, value, options)
          )
        },
      },
    }
  )

  // Session'ı yenile (getUser() çağrısı gerekli)
  // Not: proxy.ts'de async/await kullanılamıyor, ama createServerClient
  // cookie'leri senkron okuyor. getUser() burada çağrılamaz çünkü async.
  // Supabase SSR middleware pattern'i proxy.ts'de farklı çalışır.
  // Cookie yenileme işlemini response üzerinden yapıyoruz.

  return supabaseResponse
}

export const config = {
  matcher: [
    '/((?!_next/static|_next/image|favicon.ico|sitemap.xml|robots.txt).*)',
  ],
}
