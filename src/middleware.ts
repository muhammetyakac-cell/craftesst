import { createServerClient } from '@supabase/ssr'
import { NextResponse, type NextRequest } from 'next/server'

const locales = ['tr', 'en', 'nl', 'fr']
const defaultLocale = 'tr'

// Protected routes that require authentication
const protectedPaths = ['/jobs', '/feed', '/wallet', '/proposals', '/settings', '/admin']

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl

  const supabaseProjectRef = process.env.NEXT_PUBLIC_SUPABASE_PROJECT_REF || 'tpmtvsoqtljpaihygyct'
  const nonce = Buffer.from(crypto.randomUUID()).toString('base64')
  const cspHeader = `
    default-src 'self';
    script-src 'self' 'unsafe-inline' 'unsafe-eval';
    style-src 'self' 'unsafe-inline';
    img-src 'self' data: blob: https://${supabaseProjectRef}.supabase.co;
    connect-src 'self' https://*.supabase.co wss://*.supabase.co https://api.resend.com;
    font-src 'self' data:;
    frame-ancestors 'none';
    base-uri 'self';
    form-action 'self';
  `.replace(/\s{2,}/g, ' ').trim()

  const requestHeaders = new Headers(request.headers)
  requestHeaders.set('x-nonce', nonce)
  requestHeaders.set('Content-Security-Policy', cspHeader)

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
      const response = NextResponse.next({ request: { headers: requestHeaders } })
      response.headers.set('Content-Security-Policy', cspHeader)
      return response
    }
    return NextResponse.redirect(new URL(`/${defaultLocale}${pathname}`, request.url))
  }

  // --- 2. Supabase session yenileme ---
  let supabaseResponse = NextResponse.next({ request: { headers: requestHeaders } })
  supabaseResponse.headers.set('Content-Security-Policy', cspHeader)

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY

  if (!url || !key) {
    throw new Error('Supabase URL or Anon Key is missing from environment variables.')
  }

  const supabase = createServerClient(
    url,
    key,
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

  // Session'ı yenile
  const { data: { user } } = await supabase.auth.getUser()

  // --- 3. Kimlik Doğrulama (Auth) & Yetki (Role) Koruması ---
  const segments = pathname.split('/')
  const locale = segments[1]
  const pathWithoutLocale = '/' + segments.slice(2).join('/')

  const isProtected = protectedPaths.some(
    (protectedPath) => pathWithoutLocale.startsWith(protectedPath)
  )

  if (isProtected) {
    if (!user) {
      // Giriş yapılmamışsa: Usta rotaları için pro-login'e, diğerleri için standart login'e yönlendir
      const isProPath = ['/feed', '/wallet', '/proposals'].some(path => pathWithoutLocale.startsWith(path))
      const loginRedirectPath = isProPath ? `/${locale}/login/professional` : `/${locale}/login`
      return NextResponse.redirect(new URL(loginRedirectPath, request.url))
    }

    // Check role from user metadata first (set during signup)
    let userRole = user.user_metadata?.role;

    if (!userRole) {
      // Check from our custom cookie fallback
      userRole = request.cookies.get('cm-user-role')?.value;
    }

    if (!userRole) {
      // Last resort: Fetch from DB
      const { data: profile } = await supabase
        .from('profiles')
        .select('role')
        .eq('id', user.id)
        .single()

      if (!profile) {
        return NextResponse.redirect(new URL(`/${locale}/login`, request.url))
      }
      userRole = profile.role;

      // Set cookie so next requests don't hit DB
      supabaseResponse.cookies.set('cm-user-role', userRole, {
        path: '/',
        maxAge: 60 * 60 * 24 * 7, // 7 days
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'lax'
      });
    }

    // Admin sayfasına sadece ADMIN erişebilir
    if (pathWithoutLocale.startsWith('/admin') && userRole !== 'ADMIN') {
      const redirectPath = userRole === 'PROFESSIONAL' ? `/${locale}/feed` : `/${locale}/jobs`
      return NextResponse.redirect(new URL(redirectPath, request.url))
    }

    // Usta sayfalarına sadece PROFESSIONAL veya ADMIN erişebilir
    const proPaths = ['/feed', '/wallet', '/proposals']
    const isProPath = proPaths.some(path => pathWithoutLocale.startsWith(path))
    if (isProPath && userRole !== 'PROFESSIONAL' && userRole !== 'ADMIN') {
      return NextResponse.redirect(new URL(`/${locale}/jobs`, request.url))
    }

    // Müşteri sayfalarına sadece CUSTOMER veya ADMIN erişebilir
    if (pathWithoutLocale.startsWith('/jobs') && userRole !== 'CUSTOMER' && userRole !== 'ADMIN') {
      return NextResponse.redirect(new URL(`/${locale}/feed`, request.url))
    }
  }

  return supabaseResponse
}

export const config = {
  matcher: [
    '/((?!_next/static|_next/image|favicon.ico|sitemap.xml|robots.txt).*)',
  ],
}
