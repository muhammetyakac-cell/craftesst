'use client'

import { use, useState, useEffect } from 'react'
import Link from 'next/link'
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { 
  Wrench, 
  Search, 
  AlertTriangle, 
  Trash2, 
  Eye, 
  RefreshCw,
  Ban,
  Calendar,
  DollarSign,
  User,
  Download
} from 'lucide-react'
import {
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerFooter,
  DrawerTrigger,
} from "@/components/ui/drawer"
import { createClient } from '@/lib/supabase/client'
import { updateJobStatus, deleteJobRequest } from '@/app/actions/admin/jobs'

export default function JobsAdminPage({
  params,
}: {
  params: Promise<{ locale: string }>
}) {
  const { locale } = use(params)
  const supabase = createClient()

  const [loading, setLoading] = useState(true)
  const [jobs, setJobs] = useState<any[]>([])
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState<string>('all')
  const [actionLoading, setActionLoading] = useState<string | null>(null)

  const loadData = async () => {
    setLoading(true)
    const { data } = await supabase
      .from('job_requests')
      .select('*, profiles(email, full_name), service_categories(name_en), proposals(id)')
      .order('created_at', { ascending: false })

    if (data) {
      setJobs(data)
    }
    setLoading(false)
  }

  useEffect(() => {
    loadData()
  }, [supabase])

  const handleUpdateStatus = async (jobId: string, status: any) => {
    const statusText = status === 'CANCELLED' ? 'iptal etmek' : 'açık duruma getirmek'
    if (!confirm(`Bu iş talebini ${statusText} istediğinize emin misiniz?`)) return

    setActionLoading(jobId)
    const res = await updateJobStatus(jobId, status)
    if (res.success) {
      loadData()
    } else {
      alert("Hata: " + res.error)
    }
    setActionLoading(null)
  }

  const handleDeleteJob = async (jobId: string) => {
    if (!confirm("DİKKAT: Bu iş talebini kalıcı olarak silmek istediğinize emin misiniz? Bu işe verilmiş tüm teklifler ve RLS ilişkili kayıtlar da silinecektir!")) return

    setActionLoading(jobId)
    const res = await deleteJobRequest(jobId)
    if (res.success) {
      loadData()
    } else {
      alert("Hata: " + res.error)
    }
    setActionLoading(null)
  }

  // Budget formatting
  const budgetLabels: Record<string, string> = {
    'UNDER_100': '€100 altı',
    'EUR_100_300': '€100 – €300',
    'EUR_300_500': '€300 – €500',
    'EUR_500_1000': '€500 – €1.000',
    'OVER_1000': '€1.000 üstü',
    'UNKNOWN': 'Belirtilmemiş',
  }

  // Urgency formatting
  const urgencyLabels: Record<string, string> = {
    'NORMAL': 'Normal',
    'URGENT': 'Acil',
    'EMERGENCY': 'Çok Acil',
  }

  const urgencyColors: Record<string, string> = {
    'NORMAL': 'bg-gray-800 text-muted-foreground border-white/5',
    'URGENT': 'bg-amber-500/10 text-amber-400 border-amber-500/20',
    'EMERGENCY': 'bg-red-500/10 text-red-400 border-red-500/20',
  }

  // Filter jobs
  const filteredJobs = jobs.filter((job) => {
    const matchesSearch = 
      job.title?.toLowerCase().includes(search.toLowerCase()) ||
      job.description?.toLowerCase().includes(search.toLowerCase()) ||
      job.city?.toLowerCase().includes(search.toLowerCase()) ||
      job.profiles?.full_name?.toLowerCase().includes(search.toLowerCase()) ||
      job.profiles?.email?.toLowerCase().includes(search.toLowerCase()) ||
      false

    if (statusFilter !== 'all') {
      return matchesSearch && job.status === statusFilter
    }
    return matchesSearch
  })

  const exportToCSV = () => {
    const headers = ["ID", "Is Basligi", "Musteri Adi", "Musteri E-posta", "Kategori", "Sehir", "Posta Kodu", "Aciliyet", "Butce", "Teklif Sayisi", "Durum", "Yayinlanma Tarihi"]
    const rows = filteredJobs.map(job => [
      job.id,
      `"${(job.title || '').replace(/"/g, '""')}"`,
      `"${(job.profiles?.full_name || '').replace(/"/g, '""')}"`,
      job.profiles?.email || '',
      `"${(job.service_categories?.name_en || '').replace(/"/g, '""')}"`,
      `"${(job.city || '').replace(/"/g, '""')}"`,
      job.postal_code || '',
      job.urgency || '',
      budgetLabels[job.budget] || job.budget || '',
      job.proposals?.length || 0,
      job.status || '',
      new Date(job.created_at).toLocaleDateString('tr-TR')
    ])

    const csvContent = "\uFEFF" + [headers.join(","), ...rows.map(r => r.join(","))].join("\n")
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement("a")
    link.setAttribute("href", url)
    link.setAttribute("download", `is_talepleri_listesi_${new Date().toISOString().split('T')[0]}.csv`)
    link.style.visibility = 'hidden'
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
  }

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[300px]">
        <div className="animate-spin h-8 w-8 border-4 border-cyan-500 border-t-transparent rounded-full mb-3" />
        <p className="text-muted-foreground text-sm">İş talepleri yükleniyor...</p>
      </div>
    )
  }

  return (
    <div className="space-y-8">
      {/* Title */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold text-white tracking-tight flex items-center gap-2">
            <span>İş Yönetimi</span>
            <Wrench className="h-6 w-6 text-cyan-500" />
          </h1>
          <p className="text-muted-foreground text-sm mt-1">Platformda yayınlanan tüm müşteri iş taleplerini izleyin, arayın ve spam/hatalı kayıtları moderasyondan geçirin.</p>
        </div>
        <Button
          onClick={exportToCSV}
          className="sm:w-auto bg-gray-900 border border-white/10 hover:bg-white/5 text-muted-foreground rounded-xl font-bold h-11 flex items-center gap-1.5 self-end sm:self-center"
        >
          <Download className="h-4.5 w-4.5" />
          <span>CSV Olarak Aktar</span>
        </Button>
      </div>

      {/* Filter and Search Panel - Desktop */}
      <Card className="hidden xl:block border border-white/5 bg-gray-900 shadow-xl">
        <CardContent className="p-6 flex flex-row gap-4 items-center justify-between">
          {/* Search */}
          <div className="relative w-96">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-500 h-4.5 w-4.5" />
            <Input
              type="text"
              placeholder="İş başlığı, açıklaması, şehir veya müşteri..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-10 h-11 bg-gray-950 border-white/10 text-white rounded-xl placeholder:text-gray-600 focus-visible:ring-cyan-500/30 text-sm"
            />
          </div>

          {/* Filter Status Tabs */}
          <div className="flex bg-gray-950 p-1 rounded-xl border border-white/5 w-auto overflow-x-auto">
            {[
              { id: 'all', label: 'Tümü' },
              { id: 'OPEN', label: 'Açık' },
              { id: 'IN_PROGRESS', label: 'İşlemde' },
              { id: 'COMPLETED', label: 'Tamamlandı' },
              { id: 'CANCELLED', label: 'İptal' },
              { id: 'EXPIRED', label: 'Süresi Doldu' },
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setStatusFilter(tab.id)}
                className={`
                  px-4 py-2 rounded-lg text-xs font-bold tracking-wide transition-all border-0 cursor-pointer whitespace-nowrap
                  ${statusFilter === tab.id
                    ? 'bg-gradient-to-r from-blue-600 to-cyan-500 text-white shadow-lg shadow-cyan-900/30'
                    : 'text-muted-foreground hover:text-white bg-transparent'
                  }
                `}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Filter Drawer - Mobile */}
      <div className="xl:hidden">
        <Drawer>
          <DrawerTrigger asChild>
            <Button variant="outline" className="w-full bg-gray-900 border-white/10 text-white h-12 flex items-center justify-between px-4 rounded-xl shadow-lg">
              <div className="flex items-center gap-2">
                <Search className="h-4.5 w-4.5 text-cyan-400" />
                <span className="font-semibold">Arama & Filtreler</span>
              </div>
              <Badge className="bg-cyan-500/10 text-cyan-400 border-cyan-500/20">{filteredJobs.length} Sonuç</Badge>
            </Button>
          </DrawerTrigger>
          <DrawerContent className="bg-slate-950 border-slate-800 text-slate-100">
            <div className="mx-auto w-full max-w-sm p-4 space-y-6">
              <div>
                <label className="text-xs font-bold text-muted-foreground uppercase tracking-wider mb-2 block">Arama</label>
                <div className="relative">
                  <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-500 h-4.5 w-4.5" />
                  <Input
                    type="text"
                    placeholder="İş başlığı, açıklaması..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    className="pl-10 h-12 bg-gray-900 border-white/10 text-white rounded-xl placeholder:text-gray-600"
                  />
                </div>
              </div>
              
              <div>
                <label className="text-xs font-bold text-muted-foreground uppercase tracking-wider mb-2 block">Durum Filtresi</label>
                <div className="grid grid-cols-2 gap-2">
                  {[
                    { id: 'all', label: 'Tümü' },
                    { id: 'OPEN', label: 'Açık' },
                    { id: 'IN_PROGRESS', label: 'İşlemde' },
                    { id: 'COMPLETED', label: 'Tamamlandı' },
                    { id: 'CANCELLED', label: 'İptal' },
                    { id: 'EXPIRED', label: 'Süresi Doldu' },
                  ].map((tab) => (
                    <button
                      key={`mob-${tab.id}`}
                      onClick={() => setStatusFilter(tab.id)}
                      className={`
                        h-10 rounded-lg text-xs font-bold transition-all border
                        ${statusFilter === tab.id
                          ? 'bg-blue-500/10 border-blue-500/30 text-blue-400'
                          : 'bg-slate-900 border-slate-800 text-muted-foreground hover:text-white'
                        }
                      `}
                    >
                      {tab.label}
                    </button>
                  ))}
                </div>
              </div>

              <DrawerFooter className="px-0 pb-0 pt-2">
                <DrawerClose asChild>
                  <Button className="w-full bg-blue-600 hover:bg-blue-700 text-white h-12 rounded-xl">Sonuçları Gör ({filteredJobs.length})</Button>
                </DrawerClose>
              </DrawerFooter>
            </div>
          </DrawerContent>
        </Drawer>
      </div>

      {/* Jobs List */}
      <div className="grid gap-4">
        {filteredJobs.length === 0 ? (
          <Card className="border border-dashed border-white/10 bg-gray-950 py-12 text-center text-gray-500">
            Aradığınız kriterlere uygun iş talebi bulunamadı.
          </Card>
        ) : (
          filteredJobs.map((job) => {
            const bidsCount = job.proposals?.length || 0
            return (
              <Card key={job.id} className="border border-white/5 bg-gray-900 shadow-lg hover:border-white/10 transition-colors">
                <CardContent className="p-6 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
                  
                  {/* Content Area */}
                  <div className="space-y-3 flex-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <Badge className="bg-cyan-500/10 text-cyan-400 border-cyan-500/20 font-extrabold text-[10px] uppercase">
                        {job.service_categories?.name_en}
                      </Badge>
                      <Badge className={urgencyColors[job.urgency]} variant="outline">
                        ⚡ {urgencyLabels[job.urgency]}
                      </Badge>
                      <Badge className={`
                        font-bold text-[10px]
                        ${job.status === 'OPEN' ? 'bg-cyan-500/10 text-cyan-400 border-cyan-500/20' : ''}
                        ${job.status === 'IN_PROGRESS' ? 'bg-blue-500/10 text-blue-400 border-blue-500/20' : ''}
                        ${job.status === 'COMPLETED' ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' : ''}
                        ${job.status === 'CANCELLED' ? 'bg-red-500/10 text-red-400 border-red-500/20' : ''}
                        ${job.status === 'EXPIRED' ? 'bg-gray-500/10 text-muted-foreground border-gray-500/20' : ''}
                      `}>
                        {job.status}
                      </Badge>
                    </div>

                    <h3 className="font-extrabold text-white text-lg tracking-tight leading-snug">{job.title}</h3>
                    
                    <p className="text-xs text-muted-foreground line-clamp-2 max-w-2xl bg-gray-950/40 p-3 rounded-lg border border-white/[0.02]">
                      {job.description}
                    </p>

                    <div className="flex flex-wrap gap-x-5 gap-y-1.5 text-xs text-muted-foreground font-medium pt-1">
                      <span className="flex items-center gap-1">📍 {job.city} ({job.postal_code})</span>
                      <span className="flex items-center gap-1"><User className="h-3.5 w-3.5 text-gray-500" /> {job.profiles?.full_name} ({job.profiles?.email})</span>
                      <span className="flex items-center gap-1"><Calendar className="h-3.5 w-3.5 text-gray-500" /> {new Date(job.created_at).toLocaleDateString('tr-TR')}</span>
                      <span className="flex items-center gap-1"><DollarSign className="h-3.5 w-3.5 text-gray-500" /> {budgetLabels[job.budget] || job.budget}</span>
                      <span className="text-yellow-500 font-bold">💬 {bidsCount} Teklif Alındı</span>
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex flex-wrap lg:flex-col gap-2 w-full lg:w-auto shrink-0 justify-end items-stretch border-t lg:border-t-0 pt-4 lg:pt-0 border-white/5">
                    <Link href={`/${locale}/jobs/${job.id}`}>
                      <Button variant="outline" size="sm" className="h-9 border-white/10 hover:bg-white/5 text-muted-foreground rounded-lg text-xs font-bold w-full flex items-center justify-center gap-1">
                        <Eye className="h-3.5 w-3.5" /> Müşteri Gözünden Gör
                      </Button>
                    </Link>

                    {job.status === 'OPEN' ? (
                      <Button
                        size="sm"
                        variant="outline"
                        className="h-9 text-red-500 border-red-500/25 hover:bg-red-500/5 rounded-lg text-xs font-bold flex items-center justify-center gap-1"
                        onClick={() => handleUpdateStatus(job.id, 'CANCELLED')}
                        disabled={actionLoading === job.id}
                      >
                        <Ban className="h-3.5 w-3.5" />
                        <span>Yayından Kaldır</span>
                      </Button>
                    ) : (
                      job.status === 'CANCELLED' && (
                        <Button
                          size="sm"
                          variant="outline"
                          className="h-9 text-emerald-400 border-emerald-500/25 hover:bg-emerald-500/5 rounded-lg text-xs font-bold flex items-center justify-center gap-1"
                          onClick={() => handleUpdateStatus(job.id, 'OPEN')}
                          disabled={actionLoading === job.id}
                        >
                          <RefreshCw className="h-3.5 w-3.5" />
                          <span>Yeniden Aç</span>
                        </Button>
                      )
                    )}

                    <Button
                      size="sm"
                      variant="outline"
                      className="h-9 text-red-500 hover:text-white border-red-500/25 hover:bg-red-600 rounded-lg text-xs font-bold flex items-center justify-center gap-1"
                      onClick={() => handleDeleteJob(job.id)}
                      disabled={actionLoading === job.id}
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      <span>İşi Sil</span>
                    </Button>
                  </div>

                </CardContent>
              </Card>
            )
          })
        )}
      </div>
    </div>
  )
}