'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { 
  LayoutDashboard, 
  ListTodo, 
  Wallet, 
  User, 
  Wrench, 
  Users, 
  Coins, 
  FolderTree, 
  MessageSquare,
  Menu
} from 'lucide-react'
import { ROLE_LINKS } from '@/lib/nav/role-links'
import { useTranslation } from '@/components/providers/I18nProvider'
import { motion } from 'framer-motion'
import {
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
} from "@/components/ui/drawer"
import { Button } from '@/components/ui/button'

interface BottomNavProps {
  locale: string
  role: 'PROFESSIONAL' | 'CUSTOMER' | 'ADMIN'
}

export function BottomNav({ locale, role }: BottomNavProps) {
  const pathname = usePathname()
  const { t } = useTranslation()

  const mapLinks = (links: readonly any[]) => links.map(item => ({
    name: item.fallback ? (t(item.label) || item.fallback) : t(item.label),
    href: `/${locale}${item.href}`,
    icon: item.icon,
    exact: item.exact
  }))

  const links = role === 'PROFESSIONAL' 
    ? mapLinks(ROLE_LINKS.PROFESSIONAL) 
    : role === 'CUSTOMER' 
      ? mapLinks(ROLE_LINKS.CUSTOMER) 
      : mapLinks(ROLE_LINKS.ADMIN)

  const adminMoreLinks = role === 'ADMIN' ? mapLinks(ROLE_LINKS.ADMIN_MORE) : []

  return (
    <div className="sm:hidden fixed bottom-0 left-0 right-0 h-16 bg-background/95 backdrop-blur-md border-t border-border/50 flex items-center justify-around z-40 px-2 pb-safe shadow-lg">
      {links.map((item) => {
        const isActive = (item as any).exact 
          ? pathname === item.href 
          : (pathname === item.href || pathname.startsWith(`${item.href}/`))
          
        return (
          <Link
            key={item.name}
            href={item.href}
            className={`flex flex-col items-center justify-center flex-1 h-full min-h-[44px] min-w-[44px] transition-all relative ${
              isActive ? 'text-primary font-semibold' : 'text-muted-foreground hover:text-foreground'
            }`}
          >
            {isActive && (
              <motion.div
                layoutId="bottom-active-pill"
                className="absolute inset-0 bg-primary/10 rounded-xl m-1"
                transition={{ type: 'spring', stiffness: 380, damping: 30 }}
              />
            )}
            <item.icon className={`h-5 w-5 ${isActive ? 'text-primary scale-110' : 'text-muted-foreground'} transition-all`} />
            <span className="text-[10px] mt-1 truncate max-w-full px-1">{item.name}</span>
          </Link>
        )
      })}

      {/* Admin More Drawer */}
      {role === 'ADMIN' && (
        <Drawer>
          <DrawerTrigger asChild>
            <button aria-label={t('a11y.menu') || 'Menü'} className="flex flex-col items-center justify-center flex-1 h-full min-h-[44px] min-w-[44px] transition-all text-muted-foreground hover:text-foreground">
              <Menu className="h-5 w-5 transition-all" aria-hidden="true" />
              <span className="text-[10px] mt-1 truncate max-w-full px-1">{t('a11y.menu') || 'Menü'}</span>
            </button>
          </DrawerTrigger>
          <DrawerContent className="bg-background border-border">
            <div className="mx-auto w-full max-w-sm">
              <DrawerHeader>
                <DrawerTitle className="text-foreground">{t('admin.otherMenus') || 'Diğer Menüler'}</DrawerTitle>
                <DrawerDescription className="text-muted-foreground">
                  {t('admin.otherMenusDesc') || 'Admin paneline ait diğer sayfalara erişin.'}
                </DrawerDescription>
              </DrawerHeader>
              <div className="p-4 grid gap-3">
                {adminMoreLinks.map((item) => {
                  const isActive = pathname === item.href || pathname.startsWith(`${item.href}/`)
                  return (
                    <Link key={item.name} href={item.href}>
                      <Button 
                        variant={isActive ? 'secondary' : 'outline'} 
                        className={`w-full justify-start h-12 ${isActive ? 'bg-primary/10 text-primary border-primary/20' : 'bg-transparent border-border text-foreground'}`}
                      >
                        <item.icon className="mr-2 h-5 w-5" />
                        {item.name}
                      </Button>
                    </Link>
                  )
                })}
              </div>
              <DrawerFooter>
                <DrawerClose asChild>
                  <Button variant="outline" className="border-border bg-transparent text-foreground">{t('common.close') || 'Kapat'}</Button>
                </DrawerClose>
              </DrawerFooter>
            </div>
          </DrawerContent>
        </Drawer>
      )}
    </div>
  )
}
