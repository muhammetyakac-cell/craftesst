'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { useParams, usePathname } from 'next/navigation'
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Wrench, Search } from "lucide-react"
import { createClient } from '@/lib/supabase/client'
import { signOut } from '@/app/actions/auth'
import { getTranslator } from '@/lib/i18n'

export function NavBar() {
  const params = useParams()
  const pathname = usePathname()
  const locale = params.locale as string
  const supabase = createClient()
  const t = getTranslator(locale)

  const [user, setUser] = useState<any>(null)
  const [userRole, setUserRole] = useState('CUSTOMER')
  const [loading, setLoading] = useState(true)
  const [scrolled, setScrolled] = useState(false)

  useEffect(() => {
    supabase.auth.getUser().then(({ data: { user } }) => {
      setUser(user)
      if (user) {
        supabase.from('profiles').select('role').eq('id', user.id).single()
          .then(({ data }) => {
            if (data) setUserRole(data.role)
            setLoading(false)
          })
      } else {
        setLoading(false)
      }
    })
  }, [supabase])

  useEffect(() => {
    const handleScroll = () => {
      if (window.scrollY > 20) {
        setScrolled(true)
      } else {
        setScrolled(false)
      }
    }
    window.addEventListener('scroll', handleScroll)
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  const getLanguagePath = (langCode: string) => {
    if (!pathname) return `/${langCode}`
    const segments = pathname.split('/')
    // segments[0] is empty because path starts with /
    // segments[1] is the locale (e.g. 'tr', 'nl', 'fr')
    segments[1] = langCode
    return segments.join('/')
  }

  return (
    <header className={`px-6 flex items-center justify-between sticky top-0 z-50 transition-all duration-300 ${
      scrolled 
        ? 'py-2.5 bg-background/95 border-b border-border shadow-md backdrop-blur-md' 
        : 'py-5 bg-background/80 border-b border-transparent backdrop-blur-sm'
    }`}>
      <Link href={`/${locale}`} className="flex items-center gap-2">
        <div className="h-8 w-8 rounded-lg bg-gradient-to-br from-primary to-accent flex items-center justify-center">
          <Wrench className="h-4 w-4 text-primary-foreground" aria-hidden="true" />
        </div>
        <span className="text-xl font-bold tracking-tight text-foreground">craftmatch<span className="text-accent font-extrabold">.be</span></span>
      </Link>
      <div className="flex items-center gap-4">
        <div className="flex gap-1 mr-2 bg-muted rounded-full p-0.5">
          {['TR', 'NL', 'FR'].map((lang) => (
            <Link
              key={lang}
              href={getLanguagePath(lang.toLowerCase())}
              className={`text-[10px] sm:text-xs font-bold px-2 py-1 rounded-full transition-all ${
                locale === lang.toLowerCase()
                  ? 'bg-background text-accent shadow-xs'
                  : 'text-muted-foreground hover:text-foreground'
              }`}
            >
              {lang}
            </Link>
          ))}
        </div>
        {!loading && user ? (
          <div className="flex items-center gap-3">
            <span className="text-sm text-muted-foreground hidden md:inline">
              {t('welcome')}, <strong>{user.user_metadata?.full_name || user.email}</strong>
            </span>
            <Link href={userRole === 'PROFESSIONAL' ? `/${locale}/feed` : userRole === 'ADMIN' ? `/${locale}/admin` : `/${locale}/jobs`}>
              <Button size="sm" className="bg-primary hover:bg-primary/90 text-primary-foreground rounded-full font-semibold">
                {t('dashboard')}
              </Button>
            </Link>
            <form action={signOut.bind(null, locale)}>
              <Button type="submit" variant="ghost" size="sm" className="text-muted-foreground hover:text-destructive font-medium">{t('logout')}</Button>
            </form>
          </div>
        ) : !loading ? (
          <div className="flex items-center gap-2">
            <Link href={`/${locale}/login/professional`}>
              <Button variant="ghost" size="sm" className="text-muted-foreground hover:text-accent font-semibold hidden md:inline-flex">{t('loginPro')}</Button>
            </Link>
            <Link href={`/${locale}/login`}>
              <Button variant="ghost" size="sm" className="text-muted-foreground hover:text-foreground font-semibold">{t('login')}</Button>
            </Link>
            <Link href={`/${locale}/signup`}>
              <Button size="sm" className="bg-primary hover:bg-primary/90 text-primary-foreground rounded-full font-semibold">{t('signup')}</Button>
            </Link>
          </div>
        ) : null}
      </div>
    </header>
  )
}
