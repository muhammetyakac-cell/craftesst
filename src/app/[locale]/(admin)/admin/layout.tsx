'use client'

import { use, useState, useEffect } from 'react'
import { useRouter, usePathname } from 'next/navigation'
import Link from 'next/link'
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { 
  Wrench, 
  Shield, 
  LayoutDashboard, 
  Users, 
  FileText, 
  Coins, 
  ArrowLeft,
  Menu,
  X,
  FolderTree,
  MessageSquare
} from 'lucide-react'
import { createClient } from '@/lib/supabase/client'
import { makeAdmin } from '@/app/actions/admin/users'
import { BottomNav } from '@/components/layout/BottomNav'

export default function AdminLayout({
  children,
  params,
}: {
  children: React.ReactNode
  params: Promise<{ locale: string }>
}) {
  const { locale } = use(params)
  const router = useRouter()
  const pathname = usePathname()
  const supabase = createClient()

  const [isAdmin, setIsAdmin] = useState(false)
  const [loading, setLoading] = useState(true)
  const [userId, setUserId] = useState<string | null>(null)
  const [makingAdmin, setMakingAdmin] = useState(false)
  const [sidebarOpen, setSidebarOpen] = useState(false)

  useEffect(() => {
    async function checkAuth() {
      setLoading(true)
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) {
        router.push(`/${locale}/login`)
        return
      }

      setUserId(user.id)

      // Admin check
      const { data: profile } = await supabase
        .from('profiles')
        .select('role')
        .eq('id', user.id)
        .single()

      if (profile?.role === 'ADMIN') {
        setIsAdmin(true)
      }
      setLoading(false)
    }
    checkAuth()
  }, [locale, router, supabase])

  const handleMakeAdmin = async () => {
    if (!userId) return
    setMakingAdmin(true)
    const result = await makeAdmin(userId)
    if (result.success) {
      setIsAdmin(true)
      router.refresh()
      window.location.reload()
    }
    setMakingAdmin(false)
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center bg-gray-950 min-h-screen">
        <div className="flex flex-col items-center gap-3">
          <div className="animate-spin h-10 w-10 border-4 border-cyan-500 border-t-transparent rounded-full shadow-lg shadow-cyan-500/25" />
          <span className="text-muted-foreground font-semibold tracking-wider text-sm">Yükleniyor...</span>
        </div>
      </div>
    )
  }

  if (!isAdmin) {
    return (
      <div className="flex-1 flex items-center justify-center bg-gray-950 min-h-screen px-6">
        <Card className="w-full max-w-md shadow-2xl border-0 bg-gray-900 text-gray-100 ring-1 ring-white/10">
          <CardContent className="py-12 text-center space-y-6">
            <div className="h-16 w-16 rounded-2xl bg-gradient-to-br from-yellow-500 to-amber-600 flex items-center justify-center mx-auto shadow-lg shadow-yellow-500/20">
              <Shield className="h-8 w-8 text-white animate-pulse" />
            </div>
            <div className="space-y-2">
              <h2 className="text-2xl font-extrabold text-white tracking-tight">Admin Yetkisi Gerekli</h2>
              <p className="text-muted-foreground text-sm max-w-xs mx-auto">Bu yönetim paneline erişmek için admin rolüne sahip olmalısınız.</p>
            </div>
            <Button
              className="w-full h-11 bg-gradient-to-r from-blue-600 to-cyan-500 hover:from-blue-700 hover:to-cyan-600 text-white font-bold rounded-xl shadow-lg shadow-cyan-500/25 border-0"
              onClick={handleMakeAdmin}
              disabled={makingAdmin}
            >
              {makingAdmin ? 'Yetkilendiriliyor...' : 'Kendimi Admin Yap'}
            </Button>
            <p className="text-xs text-gray-500">
              Bu buton sadece sistemde hiç admin bulunmuyorsa çalışır. İlk admin kurulumunu kolaylaştırmak içindir.
            </p>
          </CardContent>
        </Card>
      </div>
    )
  }

  const navItems = [
    { label: 'Genel Bakış', path: `/${locale}/admin`, icon: LayoutDashboard },
    { label: 'Usta Yönetimi', path: `/${locale}/admin/professionals`, icon: Users },
    { label: 'İş Yönetimi', path: `/${locale}/admin/jobs`, icon: Wrench },
    { label: 'Token Defteri', path: `/${locale}/admin/tokens`, icon: Coins },
    { label: 'Kategori Yönetimi', path: `/${locale}/admin/categories`, icon: FolderTree },
    { label: 'Yorum Moderasyonu', path: `/${locale}/admin/reviews`, icon: MessageSquare },
  ]

  const isActive = (path: string) => {
    if (path === `/${locale}/admin`) {
      return pathname === path
    }
    return pathname.startsWith(path)
  }

  return (
    <div className="min-h-screen bg-gray-950 flex flex-col md:flex-row text-gray-100 pb-16 sm:pb-0">
      {/* Mobile Header */}
      <div className="md:hidden flex items-center justify-between px-6 py-4 bg-gray-900 border-b border-white/5 sticky top-0 z-50">
        <Link href={`/${locale}`} className="flex items-center gap-2">
          <div className="h-7 w-7 rounded-lg bg-gradient-to-br from-blue-600 to-cyan-500 flex items-center justify-center">
            <Wrench className="h-3.5 w-3.5 text-white" />
          </div>
          <span className="text-lg font-extrabold text-white">craftmatch<span className="text-cyan-500">.be</span></span>
        </Link>
        <div className="flex items-center gap-2">
          <Badge className="bg-red-500/10 text-red-400 border-red-500/25">
            Admin
          </Badge>
          <button 
            onClick={() => setSidebarOpen(!sidebarOpen)}
            className="p-1 text-muted-foreground hover:text-white bg-transparent border-0 cursor-pointer hidden"
          >
            {sidebarOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>
        </div>
      </div>

      {/* Sidebar - Desktop & Mobile overlay */}
      <aside className={`
        fixed inset-y-0 left-0 z-40 w-64 bg-gray-900 border-r border-white/5 flex flex-col justify-between transform transition-transform duration-300 ease-in-out
        md:translate-x-0 md:static md:h-screen
        ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'}
      `}>
        <div className="flex flex-col">
          {/* Logo Section */}
          <div className="hidden md:flex items-center justify-between px-6 py-6 border-b border-white/5 bg-gray-950">
            <Link href={`/${locale}`} className="flex items-center gap-2">
              <div className="h-8 w-8 rounded-lg bg-gradient-to-br from-blue-600 to-cyan-500 flex items-center justify-center shadow-lg shadow-cyan-500/25">
                <Wrench className="h-4 w-4 text-white" />
              </div>
              <span className="text-xl font-black text-white tracking-tight">craftmatch<span className="text-cyan-400">.be</span></span>
            </Link>
          </div>

          <div className="px-6 py-3 flex items-center gap-2 md:hidden">
            <Badge className="bg-red-500/10 text-red-400 border-red-500/20">
              Admin Kontrol
            </Badge>
          </div>

          {/* Navigation Links */}
          <nav className="px-4 py-6 space-y-1">
            {navItems.map((item, idx) => {
              const active = isActive(item.path)
              return (
                <Link
                  key={idx}
                  href={item.path}
                  onClick={() => setSidebarOpen(false)}
                  className={`
                    flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-bold tracking-wide transition-all group
                    ${active 
                      ? 'bg-gradient-to-r from-blue-600/20 to-cyan-500/10 text-cyan-400 border-l-4 border-cyan-500 shadow-md shadow-cyan-950/20' 
                      : 'text-muted-foreground hover:text-white hover:bg-white/5 border-l-4 border-transparent'
                    }
                  `}
                >
                  <item.icon className={`h-4.5 w-4.5 shrink-0 transition-colors ${active ? 'text-cyan-400' : 'text-muted-foreground group-hover:text-white'}`} />
                  {item.label}
                </Link>
              )
            })}
          </nav>
        </div>

        {/* Sidebar Footer */}
        <div className="p-4 border-t border-white/5 bg-gray-950">
          <Link href={`/${locale}`}>
            <Button variant="ghost" className="w-full text-muted-foreground hover:text-white flex items-center gap-2 justify-start hover:bg-white/5 rounded-xl">
              <ArrowLeft className="h-4 w-4" />
              <span>Ana Sayfaya Dön</span>
            </Button>
          </Link>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 flex flex-col h-screen overflow-y-auto bg-gray-950 pb-16 sm:pb-0">
        {/* Top Header - Desktop only */}
        <header className="hidden md:flex items-center justify-between px-8 py-5 bg-gray-900 border-b border-white/5 sticky top-0 z-30">
          <div className="flex items-center gap-2">
            <Shield className="h-4.5 w-4.5 text-red-500" />
            <span className="text-sm font-extrabold tracking-wider text-red-400 uppercase">Yönetici Paneli</span>
          </div>
          <div className="flex items-center gap-4">
            <span className="text-xs text-gray-500 font-semibold">Gelişmiş Modifikasyon ve İzleme Aktif</span>
            <Badge className="bg-red-500/10 text-red-400 border-red-500/25 font-bold">
              ROOT ADMIN
            </Badge>
          </div>
        </header>

        {/* Screen Content */}
        <div className="flex-1 p-6 md:p-8 max-w-6xl w-full mx-auto">
          {children}
        </div>
      </main>

      {/* Mobile Sidebar overlay backdrop */}
      {sidebarOpen && (
        <div 
          onClick={() => setSidebarOpen(false)}
          className="fixed inset-0 bg-black/60 backdrop-blur-sm z-30 md:hidden animate-fade-in"
        />
      )}

      {/* Admin Bottom Nav for Mobile */}
      <BottomNav locale={locale} role="ADMIN" />
    </div>
  )
}
