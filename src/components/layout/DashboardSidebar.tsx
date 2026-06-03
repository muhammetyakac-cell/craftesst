'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { Wrench, Briefcase, ListTodo, Wallet, User, Star, LogOut, MessageSquare, ChevronRight, LayoutDashboard, Settings } from 'lucide-react'
import { createClient } from '@/lib/supabase/client'
import { useRouter } from 'next/navigation'
import { getTranslator } from '@/lib/i18n'
import { motion } from 'framer-motion'
import { buttonPress } from '@/lib/animation'

interface SidebarProps {
  locale: string
  role: 'PROFESSIONAL' | 'CUSTOMER'
  profileData: any // Müşteri için profile, Usta için professional + profile birleşimi olabilir
}

export function DashboardSidebar({ locale, role, profileData }: SidebarProps) {
  const pathname = usePathname()
  const router = useRouter()
  const supabase = createClient()
  const t = getTranslator(locale)

  const handleLogout = async () => {
    await supabase.auth.signOut()
    router.push(`/${locale}/login`)
  }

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
    <div className="hidden sm:flex sm:w-20 lg:w-72 bg-slate-950 text-slate-300 min-h-screen flex flex-col fixed left-0 top-0 overflow-y-auto border-r border-slate-800/60 shadow-2xl z-40">
      {/* Logo Area */}
      <div className="p-6 flex justify-center lg:justify-start">
        <Link href={`/${locale}`} className="flex items-center gap-3 group">
          <div className="h-10 w-10 rounded-xl bg-gradient-to-br from-blue-600 to-cyan-500 flex items-center justify-center shadow-lg shadow-blue-500/20 group-hover:shadow-blue-500/40 transition-all duration-300 shrink-0">
            <Wrench className="h-5 w-5 text-white" />
          </div>
          <span className="text-2xl font-bold tracking-tight text-white group-hover:text-blue-50 transition-colors hidden lg:inline">craftmatch<span className="text-blue-500">.be</span></span>
        </Link>
      </div>

      {/* User Info Card */}
      <div className="px-3 lg:px-5 pb-6">
        <div className="bg-slate-900/80 rounded-2xl p-3 lg:p-4 border border-slate-800 shadow-inner flex flex-col items-center lg:items-start">
          <div className="flex items-center gap-3 w-full justify-center lg:justify-start">
            <div className="h-12 w-12 rounded-full bg-gradient-to-br from-slate-700 to-slate-800 flex items-center justify-center shrink-0 border border-slate-600">
              <User className="h-6 w-6 text-slate-300" />
            </div>
            <div className="flex-1 min-w-0 hidden lg:block">
              <h3 className="font-semibold text-white truncate">
                {profileData?.display_name || profileData?.full_name || 'Kullanıcı'}
              </h3>
              <div className="flex items-center gap-1.5 mt-0.5">
                <span className="flex h-2 w-2 rounded-full bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.8)]" />
                <p className="text-xs text-slate-400 font-medium tracking-wide uppercase">
                  {role === 'PROFESSIONAL' ? t('sidebar.proAccount') : t('sidebar.customerAccount')}
                </p>
              </div>
            </div>
          </div>

          {role === 'PROFESSIONAL' && (
            <div className="space-y-3 mt-4 pt-4 border-t border-slate-800/80 w-full hidden lg:block">
              <div className="flex justify-between items-center text-sm group cursor-pointer">
                <span className="text-slate-400 flex items-center gap-2 group-hover:text-slate-300 transition-colors"><Wallet className="h-4 w-4"/> {t('sidebar.balance')}</span>
                <span className="font-bold text-blue-400 group-hover:text-blue-300 transition-colors">{profileData?.token_balance || 0}</span>
              </div>
              <div className="flex justify-between items-center text-sm group cursor-pointer">
                <span className="text-slate-400 flex items-center gap-2 group-hover:text-slate-300 transition-colors"><Star className="h-4 w-4 text-amber-500"/> {t('sidebar.score')}</span>
                <span className="font-bold text-amber-400 group-hover:text-amber-300 transition-colors">
                  {profileData?.avg_rating ? profileData.avg_rating.toFixed(1) : 'Yeni'}
                </span>
              </div>
              <div className="flex justify-between items-center text-sm group cursor-pointer">
                <span className="text-slate-400 flex items-center gap-2 group-hover:text-slate-300 transition-colors"><MessageSquare className="h-4 w-4"/> {t('sidebar.reviews')}</span>
                <span className="font-bold text-slate-200 group-hover:text-white transition-colors">{profileData?.total_reviews || 0}</span>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-2 lg:px-3 space-y-1">
        <div className="px-3 mb-3 hidden lg:block">
          <span className="text-[11px] font-bold text-slate-500 uppercase tracking-widest">{t('sidebar.menu')}</span>
        </div>
        {links.map((item) => {
          const isActive = pathname === item.href || pathname.startsWith(`${item.href}/`)
          return (
            <Link
              key={item.name}
              href={item.href}
              className={`flex items-center justify-center lg:justify-start gap-3 px-3 py-3.5 lg:py-3 rounded-xl transition-all duration-200 group relative overflow-hidden min-h-[44px] min-w-[44px] ${
                isActive 
                  ? 'bg-blue-600/10 text-blue-400 font-medium' 
                  : 'text-slate-400 hover:bg-slate-800/50 hover:text-slate-200'
              }`}
            >
              {isActive && (
                <motion.div 
                  layoutId="active-nav"
                  className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-6 bg-blue-500 rounded-r-full shadow-[0_0_8px_rgba(59,130,246,0.8)]"
                />
              )}
              <item.icon className={`h-5 w-5 ${isActive ? 'text-blue-400' : 'text-slate-500 group-hover:text-slate-300'} transition-colors shrink-0`} />
              <span className="flex-1 hidden lg:block truncate">{item.name}</span>
              {isActive && <ChevronRight className="h-4 w-4 opacity-50 hidden lg:block shrink-0" />}
            </Link>
          )
        })}
      </nav>

      {/* Footer Actions */}
      <div className="p-2 lg:p-4 mt-auto">
        <motion.div {...buttonPress}>
          <button
            onClick={handleLogout}
            className="flex items-center justify-center gap-2 w-full px-3 py-3.5 lg:py-3 text-slate-400 hover:text-red-400 hover:bg-red-500/10 rounded-xl transition-all duration-200 font-medium border border-transparent hover:border-red-500/20 min-h-[44px]"
          >
            <LogOut className="h-5 w-5 shrink-0" />
            <span className="hidden lg:block">{t('sidebar.logout')}</span>
          </button>
        </motion.div>
      </div>
    </div>
  )
}
