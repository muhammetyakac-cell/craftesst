'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { LayoutDashboard, ListTodo, Wallet, User, Wrench } from 'lucide-react'
import { getTranslator } from '@/lib/i18n'
import { motion } from 'framer-motion'

interface BottomNavProps {
  locale: string
  role: 'PROFESSIONAL' | 'CUSTOMER'
}

export function BottomNav({ locale, role }: BottomNavProps) {
  const pathname = usePathname()
  const t = getTranslator(locale)

  const proLinks = [
    { name: t('sidebar.proLinks.feed'), href: `/${locale}/feed`, icon: LayoutDashboard },
    { name: t('sidebar.proLinks.proposals'), href: `/${locale}/proposals`, icon: ListTodo },
    { name: t('sidebar.proLinks.wallet'), href: `/${locale}/wallet`, icon: Wallet },
    { name: t('sidebar.proLinks.profile'), href: `/${locale}/pro-profile`, icon: User },
  ]

  const customerLinks = [
    { name: t('sidebar.customerLinks.jobs'), href: `/${locale}/jobs`, icon: ListTodo },
    { name: t('sidebar.customerLinks.wizard'), href: `/${locale}/jobs/new`, icon: Wrench },
    { name: t('sidebar.customerLinks.profile'), href: `/${locale}/customer-profile`, icon: User },
  ]

  const links = role === 'PROFESSIONAL' ? proLinks : customerLinks

  return (
    <div className="sm:hidden fixed bottom-0 left-0 right-0 h-16 bg-slate-950/95 backdrop-blur-md border-t border-slate-800/50 flex items-center justify-around z-40 px-2 pb-safe shadow-lg">
      {links.map((item) => {
        const isActive = pathname === item.href || pathname.startsWith(`${item.href}/`)
        return (
          <Link
            key={item.name}
            href={item.href}
            className={`flex flex-col items-center justify-center flex-1 h-full min-h-[44px] min-w-[44px] transition-all relative ${
              isActive ? 'text-blue-400 font-semibold' : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            {isActive && (
              <motion.div
                layoutId="bottom-active-pill"
                className="absolute inset-0 bg-blue-500/10 rounded-xl m-1"
                transition={{ type: 'spring', stiffness: 380, damping: 30 }}
              />
            )}
            <item.icon className={`h-5 w-5 ${isActive ? 'text-blue-400 scale-110' : 'text-slate-400'} transition-all`} />
            <span className="text-[10px] mt-1 truncate max-w-full px-1">{item.name}</span>
          </Link>
        )
      })}
    </div>
  )
}
