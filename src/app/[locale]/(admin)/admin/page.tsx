'use client'

import { use, useState, useEffect } from 'react'
import Link from 'next/link'
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { 
  Wrench, 
  Users, 
  CheckCircle2, 
  XCircle, 
  Clock, 
  ArrowRight,
  TrendingUp,
  DollarSign,
  Coins,
  FileSpreadsheet
} from 'lucide-react'
import { createClient } from '@/lib/supabase/client'
import { approveProfessional, rejectProfessional } from '@/app/actions/admin/approvals'

export default function AdminDashboardPage({
  params,
}: {
  params: Promise<{ locale: string }>
}) {
  const { locale } = use(params)
  const supabase = createClient()

  const [loading, setLoading] = useState(true)
  const [pendingPros, setPendingPros] = useState<any[]>([])
  const [recentJobs, setRecentJobs] = useState<any[]>([])
  const [recentTransactions, setRecentTransactions] = useState<any[]>([])
  const [stats, setStats] = useState({
    totalPros: 0,
    pendingPros: 0,
    activeJobs: 0,
    totalProposals: 0,
    purchasedTokens: 0,
    revenue: 0,
    completedJobsThisMonth: 0
  })
  const [actionLoading, setActionLoading] = useState<string | null>(null)

  const fetchData = async () => {
    setLoading(true)
    try {
      // 1. Fetch pre-calculated stats report
      const { getAdminStatsReport } = await import('@/app/actions/admin/stats')
      const reportRes = await getAdminStatsReport()

      if (reportRes.success && reportRes.stats) {
        const statsData = reportRes.stats as any;
        setStats({
          totalPros: statsData.totalPros || 0,
          pendingPros: statsData.pendingPros || 0,
          activeJobs: statsData.activeJobs || 0,
          totalProposals: statsData.totalProposals || 0,
          purchasedTokens: statsData.purchasedTokens || 0,
          revenue: statsData.revenue || 0,
          completedJobsThisMonth: statsData.completedJobsThisMonth || 0
        })
      }

      // 2. Fetch pending professionals for the approval queue
      const { data: pendingList } = await supabase
        .from('professionals')
        .select('*, profiles(email, full_name)')
        .eq('is_active', false)
        .order('created_at', { ascending: false })

      setPendingPros(pendingList || [])

      // 3. Fetch Son İş Talepleri (limit 5)
      const { data: recentJobsList } = await supabase
        .from('job_requests')
        .select('*, profiles(full_name), service_categories(name_en)')
        .order('created_at', { ascending: false })
        .limit(5)

      setRecentJobs(recentJobsList || [])

      // 4. Fetch Son Token Hareketleri (limit 5)
      const { data: recentTxs } = await supabase
        .from('token_transactions')
        .select('*, professionals(display_name)')
        .order('created_at', { ascending: false })
        .limit(5)

      setRecentTransactions(recentTxs || [])
    } catch (err) {
      console.error("Error loading dashboard data:", err)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchData()
  }, [supabase])

  const handleApprove = async (proId: string) => {
    setActionLoading(proId)
    const result = await approveProfessional(proId)
    if (result.success) {
      setPendingPros(prev => prev.filter(p => p.id !== proId))
      setStats(prev => ({
        ...prev,
        pendingPros: prev.pendingPros - 1
      }))
      fetchData() // Refresh everything
    } else {
      alert("Hata: " + result.error)
    }
    setActionLoading(null)
  }

  const handleReject = async (proId: string) => {
    if (!confirm("Bu usta başvurusunu reddetmek istediğinize emin misiniz? Usta veritabanından silinecektir.")) return
    setActionLoading(proId)
    const result = await rejectProfessional(proId, 'Admin tarafından reddedildi')
    if (result.success) {
      setPendingPros(prev => prev.filter(p => p.id !== proId))
      setStats(prev => ({
        ...prev,
        pendingPros: prev.pendingPros - 1,
        totalPros: prev.totalPros - 1
      }))
      fetchData() // Refresh everything
    } else {
      alert("Hata: " + result.error)
    }
    setActionLoading(null)
  }

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[300px]">
        <div className="animate-spin h-8 w-8 border-4 border-cyan-500 border-t-transparent rounded-full mb-3" />
        <p className="text-muted-foreground text-sm">Dashboard verileri yükleniyor...</p>
      </div>
    )
  }

  const statCards = [
    { label: 'Toplam Usta', value: stats.totalPros, desc: 'Kayıtlı toplam usta sayısı', icon: Users, color: 'from-blue-600/10 to-blue-500/5 text-blue-400 border-blue-500/10' },
    { label: 'Onay Bekleyen', value: stats.pendingPros, desc: 'İncelenmeyi bekleyen ustalar', icon: Clock, color: 'from-yellow-600/10 to-yellow-500/5 text-yellow-400 border-yellow-500/10', alert: stats.pendingPros > 0 },
    { label: 'Aktif İş Talebi', value: stats.activeJobs, desc: 'Ustaların teklif verebileceği açık işler', icon: Wrench, color: 'from-purple-600/10 to-purple-500/5 text-purple-400 border-purple-500/10' },
    { label: 'Toplam Teklif', value: stats.totalProposals, desc: 'Ustalar tarafından verilen teklifler', icon: FileSpreadsheet, color: 'from-emerald-600/10 to-emerald-500/5 text-emerald-400 border-emerald-500/10' },
    { label: 'Satılan Token', value: `${stats.purchasedTokens} adet`, desc: 'Ustalar tarafından satın alınan token', icon: Coins, color: 'from-cyan-600/10 to-cyan-500/5 text-cyan-400 border-cyan-500/10' },
    { label: 'Toplam Ciro', value: `€${stats.revenue.toFixed(2)}`, desc: 'Stripe üzerinden kazanılan brüt ciro', icon: DollarSign, color: 'from-pink-600/10 to-pink-500/5 text-pink-400 border-pink-500/10' },
    { label: 'Bu Ay Tamamlanan', value: stats.completedJobsThisMonth, desc: 'Bu ay başarıyla bitirilen iş ilanları', icon: CheckCircle2, color: 'from-teal-600/10 to-teal-500/5 text-teal-400 border-teal-500/10' }
  ]

  const getTxTypeBadge = (type: string) => {
    switch (type) {
      case 'PURCHASE':
        return <Badge className="bg-emerald-500/10 text-emerald-400 border-emerald-500/20">SATIN ALMA</Badge>
      case 'SPEND':
        return <Badge className="bg-red-500/10 text-red-400 border-red-500/20">HARCAMA</Badge>
      case 'GIFT':
        return <Badge className="bg-blue-500/10 text-blue-400 border-blue-500/20">HEDİYE</Badge>
      case 'EXPIRE':
        return <Badge className="bg-gray-500/10 text-muted-foreground border-gray-500/20">SÜRE AŞIMI</Badge>
      default:
        return <Badge>{type}</Badge>
    }
  }

  return (
    <div className="space-y-8">
      {/* Title */}
      <div>
        <h1 className="text-3xl font-extrabold text-white tracking-tight flex items-center gap-2">
          <span>Genel Bakış</span>
          <TrendingUp className="h-6 w-6 text-cyan-500" />
        </h1>
        <p className="text-muted-foreground text-sm mt-1">Platformun mevcut durumunu, canlı istatistiklerini ve bekleyen işleri izleyin.</p>
      </div>

      {/* Metrics Grid */}
      <div className="grid grid-cols-2 md:grid-cols-3 gap-5">
        {statCards.map((stat, i) => (
          <Card key={i} className={`border border-white/5 bg-gray-900 shadow-xl overflow-hidden relative group transition-all hover:scale-[1.01] ${stat.alert ? 'ring-2 ring-yellow-500/30' : ''}`}>
            <CardContent className="p-6">
              <div className="flex items-start justify-between">
                <div className="space-y-2">
                  <p className="text-xs text-muted-foreground font-bold uppercase tracking-wider">{stat.label}</p>
                  <p className="text-3xl font-black text-white tracking-tight">{stat.value}</p>
                </div>
                <div className={`h-11 w-11 rounded-2xl bg-gradient-to-br ${stat.color} border flex items-center justify-center shadow-inner`}>
                  <stat.icon className="h-5 w-5" />
                </div>
              </div>
              <p className="text-[11px] text-gray-500 font-medium mt-4">{stat.desc}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Pending Professionals Queue */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-bold text-white flex items-center gap-2">
            <span className="h-5 w-1 bg-yellow-500 rounded-full" />
            Usta Onay Kuyruğu ({pendingPros.length})
          </h2>
          <Link href={`/${locale}/admin/professionals?filter=pending`} className="text-xs text-cyan-400 hover:text-cyan-300 font-bold flex items-center gap-1">
            Tümünü Yönet <ArrowRight className="h-3 w-3" />
          </Link>
        </div>

        {pendingPros.length === 0 ? (
          <Card className="border border-white/5 bg-gray-900 shadow-xl">
            <CardContent className="py-8 text-center flex flex-col items-center gap-2">
              <CheckCircle2 className="h-10 w-10 text-emerald-500" />
              <p className="font-semibold text-white">Harika! Bekleyen Başvuru Yok</p>
              <p className="text-xs text-gray-500 max-w-xs">Sistemdeki tüm ustaların kayıtları incelenmiş ve onaylanmış durumda.</p>
            </CardContent>
          </Card>
        ) : (
          <div className="grid gap-3">
            {pendingPros.map((pro) => (
              <Card key={pro.id} className="border border-white/5 bg-gray-900 shadow-lg hover:border-white/10 transition-colors">
                <CardContent className="p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="font-extrabold text-white text-base">{pro.display_name}</span>
                      <Badge className="bg-yellow-500/10 text-yellow-400 border-yellow-500/20 font-bold text-[10px]">ONAY BEKLİYOR</Badge>
                    </div>
                    <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted-foreground font-medium">
                      <span>📧 {pro.profiles?.email}</span>
                      <span>📍 {pro.city} ({pro.postal_code})</span>
                      <span>📞 {pro.phone}</span>
                      {pro.kbo_number && <span className="text-cyan-400">🏢 KBO: {pro.kbo_number}</span>}
                    </div>
                  </div>
                  <div className="flex gap-2 w-full sm:w-auto shrink-0 justify-end">
                    <Link href={`/${locale}/admin/professionals/${pro.id}`}>
                      <Button variant="outline" size="sm" className="h-9 border-white/10 hover:bg-white/5 text-muted-foreground rounded-lg text-xs font-bold">
                        İncele
                      </Button>
                    </Link>
                    <Button
                      size="sm"
                      className="bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg h-9 text-xs font-bold"
                      onClick={() => handleApprove(pro.id)}
                      disabled={actionLoading === pro.id}
                    >
                      {actionLoading === pro.id ? '...' : 'Hızlı Onayla'}
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      className="text-red-500 border-red-500/20 hover:bg-red-500/5 rounded-lg h-9 text-xs font-bold"
                      onClick={() => handleReject(pro.id)}
                      disabled={actionLoading === pro.id}
                    >
                      Reddet
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>

      {/* Two Columns: Recent Jobs & Recent Tokens */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Recent Jobs */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-bold text-white flex items-center gap-2">
              <span className="h-5 w-1 bg-blue-500 rounded-full" />
              Son İş Talepleri
            </h2>
            <Link href={`/${locale}/admin/jobs`} className="text-xs text-cyan-400 hover:text-cyan-300 font-bold flex items-center gap-1">
              Tüm İşler <ArrowRight className="h-3 w-3" />
            </Link>
          </div>

          <Card className="border border-white/5 bg-gray-900 shadow-xl overflow-hidden">
            <CardContent className="p-0">
              {recentJobs.length === 0 ? (
                <p className="p-8 text-center text-gray-500 text-sm">Henüz iş talebi girilmemiş.</p>
              ) : (
                <div className="divide-y divide-white/5">
                  {recentJobs.map((job) => (
                    <div key={job.id} className="p-4 hover:bg-white/[0.02] transition-colors flex items-center justify-between gap-4">
                      <div className="min-w-0 space-y-1">
                        <div className="flex items-center gap-2">
                          <span className="text-xs text-cyan-400 font-extrabold uppercase tracking-wide">
                            {job.service_categories?.name_en}
                          </span>
                          <span className="text-[10px] text-gray-500 font-bold">
                            {new Date(job.created_at).toLocaleDateString('tr-TR')}
                          </span>
                        </div>
                        <h4 className="font-bold text-white truncate text-sm leading-snug">{job.title}</h4>
                        <p className="text-xs text-muted-foreground font-medium">📍 {job.city} · Müşteri: {job.profiles?.full_name}</p>
                      </div>
                      <div className="shrink-0 flex flex-col items-end gap-1">
                        <Badge className={`
                          text-[10px] font-bold py-0.5 px-2
                          ${job.status === 'OPEN' ? 'bg-cyan-500/10 text-cyan-400 border-cyan-500/20' : ''}
                          ${job.status === 'IN_PROGRESS' ? 'bg-blue-500/10 text-blue-400 border-blue-500/20' : ''}
                          ${job.status === 'COMPLETED' ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' : ''}
                          ${job.status === 'CANCELLED' ? 'bg-red-500/10 text-red-400 border-red-500/20' : ''}
                          ${job.status === 'EXPIRED' ? 'bg-gray-500/10 text-muted-foreground border-gray-500/20' : ''}
                        `}>
                          {job.status}
                        </Badge>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Recent Token Ledger */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-bold text-white flex items-center gap-2">
              <span className="h-5 w-1 bg-cyan-500 rounded-full" />
              Son Token Hareketleri
            </h2>
            <Link href={`/${locale}/admin/tokens`} className="text-xs text-cyan-400 hover:text-cyan-300 font-bold flex items-center gap-1">
              Defteri Aç <ArrowRight className="h-3 w-3" />
            </Link>
          </div>

          <Card className="border border-white/5 bg-gray-900 shadow-xl overflow-hidden">
            <CardContent className="p-0">
              {recentTransactions.length === 0 ? (
                <p className="p-8 text-center text-gray-500 text-sm">Henüz işlem gerçekleşmemiş.</p>
              ) : (
                <div className="divide-y divide-white/5">
                  {recentTransactions.map((tx) => (
                    <div key={tx.id} className="p-4 hover:bg-white/[0.02] transition-colors flex items-center justify-between gap-4">
                      <div className="min-w-0">
                        <div className="flex items-center gap-2 mb-1">
                          <span className="font-bold text-white text-sm truncate">{tx.professionals?.display_name}</span>
                          <span className="text-[10px] text-gray-500 font-bold">
                            {new Date(tx.created_at).toLocaleDateString('tr-TR')}
                          </span>
                        </div>
                        <p className="text-xs text-muted-foreground font-medium truncate">
                          Sebep: {tx.package_name || 'belirtilmemiş'}
                        </p>
                      </div>
                      <div className="shrink-0 flex items-center gap-3">
                        {getTxTypeBadge(tx.type)}
                        <span className={`font-black text-sm tracking-wide ${tx.amount >= 0 ? 'text-emerald-400' : 'text-red-400'}`}>
                          {tx.amount >= 0 ? `+${tx.amount}` : tx.amount}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}