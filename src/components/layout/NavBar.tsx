'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { useParams, usePathname } from 'next/navigation'
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Wrench, Search } from "lucide-react"
import { createClient } from '@/lib/supabase/client'
import { signOut } from '@/app/actions/auth'
import { useTranslation } from '@/components/providers/I18nProvider'
import { ThemeToggle } from '@/components/theme/ThemeToggle'
import type { User } from '@supabase/supabase-js'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Globe } from "lucide-react"

const LANGUAGES = ['TR', 'NL', 'FR', 'EN']

export function NavBar({ initialUser = null, initialRole = 'CUSTOMER' }: { initialUser?: User | null, initialRole?: string }) {
  const params = useParams()
  const pathname = usePathname()
  const locale = params.locale as string
  const { t } = useTranslation()

  const [user] = useState<User | null>(initialUser)
  const [userRole] = useState(initialRole)
  const [scrolled, setScrolled] = useState(false)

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
      <Link href={`/${locale}`} className="flex items-center gap-1.5 sm:gap-2 shrink-0">
        <div className="h-7 w-7 sm:h-8 sm:w-8 rounded-lg bg-gradient-to-br from-primary to-accent flex items-center justify-center shrink-0">
          <Wrench className="h-3.5 w-3.5 sm:h-4 sm:w-4 text-primary-foreground" aria-hidden="true" />
        </div>
        <span className="text-lg sm:text-xl font-bold tracking-tight text-foreground">craftmatch<span className="text-accent font-extrabold">.be</span></span>
      </Link>
      <div className="flex items-center gap-1 sm:gap-4">
        {/* Language Selector */}
        <div className="flex items-center">
          <DropdownMenu>
            <DropdownMenuTrigger className="h-8 md:h-9 px-2 md:px-3 rounded-full border border-border/50 bg-muted/30 flex items-center gap-1.5 justify-center hover:bg-muted/50 transition-colors shrink-0 outline-none focus-visible:ring-2 focus-visible:ring-primary">
              <Globe className="h-4 w-4 text-muted-foreground" />
              <span className="text-xs font-bold text-foreground hidden sm:inline">{locale.toUpperCase()}</span>
              <span className="sr-only">Dil Seçimi</span>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="min-w-[80px] p-1">
              {LANGUAGES.map((lang) => (
                <DropdownMenuItem key={lang} className="cursor-pointer justify-center p-0" asChild>
                  <Link 
                    href={getLanguagePath(lang.toLowerCase())} 
                    className={`w-full text-center font-bold text-xs py-1.5 block rounded-sm transition-colors ${
                      locale === lang.toLowerCase() 
                        ? 'text-accent bg-accent/10' 
                        : 'text-muted-foreground hover:bg-muted hover:text-foreground'
                    }`}
                  >
                    {lang}
                  </Link>
                </DropdownMenuItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>
        </div>

        <ThemeToggle />
        
        {user ? (
          <div className="flex items-center gap-2 sm:gap-3">
            <span className="text-sm text-muted-foreground hidden md:inline">
              {t('welcome')}, <strong>{user.user_metadata?.full_name || user.email}</strong>
            </span>
            <Link href={userRole === 'PROFESSIONAL' ? `/${locale}/feed` : userRole === 'ADMIN' ? `/${locale}/admin` : `/${locale}/jobs`}>
              <Button size="sm" className="bg-primary hover:bg-primary/90 text-primary-foreground rounded-full font-semibold px-3 sm:px-4 text-xs sm:text-sm h-8 sm:h-9">
                {t('dashboard')}
              </Button>
            </Link>
            <form action={signOut.bind(null, locale)}>
              <Button type="submit" variant="ghost" size="sm" className="text-muted-foreground hover:text-destructive font-medium px-2 sm:px-3 text-xs sm:text-sm h-8 sm:h-9">{t('logout')}</Button>
            </form>
          </div>
        ) : (
          <div className="flex items-center gap-1 sm:gap-2">
            <Link href={`/${locale}/login/professional`}>
              <Button variant="ghost" size="sm" className="text-muted-foreground hover:text-accent font-semibold hidden md:inline-flex">{t('loginPro')}</Button>
            </Link>
            <Link href={`/${locale}/login`}>
              <Button variant="ghost" size="sm" className="text-muted-foreground hover:text-foreground font-semibold px-2 sm:px-3 text-xs sm:text-sm h-8 sm:h-9">{t('login')}</Button>
            </Link>
            <Link href={`/${locale}/signup`}>
              <Button size="sm" className="bg-primary hover:bg-primary/90 text-primary-foreground rounded-full font-semibold px-3 sm:px-4 text-xs sm:text-sm h-8 sm:h-9">{t('signup')}</Button>
            </Link>
          </div>
        )}
      </div>
    </header>
  )
}
