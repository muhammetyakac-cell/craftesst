'use client'

import { use, useState, useEffect } from 'react'
import Link from 'next/link'
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Label } from "@/components/ui/label"
import { 
  Users, 
  Search, 
  CheckCircle2, 
  XCircle, 
  Clock, 
  Coins, 
  ShieldCheck,
  ChevronRight,
  Plus,
  Sparkles,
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
import { approveProfessional, updateProfessionalActiveState } from '@/app/actions/admin/approvals'
import { adjustProfessionalTokens } from '@/app/actions/admin/tokens'

export default function ProfessionalsAdminPage({
  params,
}: {
  params: Promise<{ locale: string }>
}) {
  const { locale } = use(params)
  const supabase = createClient()

  const [loading, setLoading] = useState(true)
  const [professionals, setProfessionals] = useState<any[]>([])
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState<'all' | 'active' | 'pending' | 'rejected'>('all')

  // Token Modal / Dialog State
  const [selectedPro, setSelectedPro] = useState<any | null>(null)
  const [tokenAmount, setTokenAmount] = useState('')
  const [tokenReason, setTokenReason] = useState('')
  const [tokenLoading, setTokenLoading] = useState(false)
  const [actionLoading, setActionLoading] = useState<string | null>(null)

  const loadData = async () => {
    setLoading(true)
    const { data } = await supabase
      .from('professionals')
      .select('*, profiles(email, full_name)')
      .order('created_at', { ascending: false })

    if (data) {
      setProfessionals(data)
    }
    setLoading(false)
  }

  useEffect(() => {
    loadData()
  }, [supabase])

  const handleApprove = async (proId: string) => {
    setActionLoading(proId)
    const res = await approveProfessional(proId)
    if (res.success) {
      loadData()
    } else {
      alert("Hata: " + res.error)
    }
    setActionLoading(null)
  }

  const handleDeactivate = async (proId: string, currentState: boolean) => {
    const actionName = currentState ? "deaktif etmek" : "aktif etmek"
    if (!confirm(`Bu ustanın hesabını ${actionName} istediğinize emin misiniz?`)) return

    setActionLoading(proId)
    const res = await updateProfessionalActiveState(proId, !currentState)
    if (res.success) {
      loadData()
    } else {
      alert("Hata: " + res.error)
    }
    setActionLoading(null)
  }

  const handleAdjustTokens = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!selectedPro) return

    const amount = parseInt(tokenAmount)
    if (isNaN(amount) || amount === 0) {
      alert("Lütfen geçerli bir token miktarı girin.")
      return
    }

    setTokenLoading(true)
    const res = await adjustProfessionalTokens(
      selectedPro.id, 
      amount, 
      tokenReason || "Admin Tarafından Manuel Düzeltme", 
      amount > 0 ? 'GIFT' : 'SPEND'
    )

    if (res.success) {
      alert("Token miktarı başarıyla güncellendi!")
      setSelectedPro(null)
      setTokenAmount('')
      setTokenReason('')
      loadData()
    } else {
      alert("Hata: " + res.error)
    }
    setTokenLoading(false)
  }

  // Filter professionals
  const filteredPros = professionals.filter((pro) => {
    const nameMatch = pro.display_name?.toLowerCase().includes(search.toLowerCase()) || false
    const emailMatch = pro.profiles?.email?.toLowerCase().includes(search.toLowerCase()) || false
    const cityMatch = pro.city?.toLowerCase().includes(search.toLowerCase()) || false

    const matchesSearch = nameMatch || emailMatch || cityMatch

    if (statusFilter === 'active') {
      return matchesSearch && pro.is_active
    }
    if (statusFilter === 'pending') {
      return matchesSearch && !pro.is_active && pro.status !== 'REJECTED'
    }
    if (statusFilter === 'rejected') {
      return matchesSearch && pro.status === 'REJECTED'
    }
    return matchesSearch
  })

  const exportToCSV = () => {
    const headers = ["ID", "Gorunur Isim", "E-posta", "Telefon", "Sehir", "Posta Kodu", "KBO Numarasi", "BTW Numarasi", "Onay Durumu", "Token Bakiyesi", "Ortalama Puan", "Yorum Sayisi", "Kayit Tarihi"]
    const rows = filteredPros.map(pro => [
      pro.id,
      `"${(pro.display_name || '').replace(/"/g, '""')}"`,
      pro.profiles?.email || '',
      pro.phone || '',
      `"${(pro.city || '').replace(/"/g, '""')}"`,
      pro.postal_code || '',
      pro.kbo_number || '',
      pro.btw_number || '',
      pro.status === 'REJECTED' ? "Reddedildi" : pro.is_active ? "Aktif" : "Onay Bekliyor",
      pro.token_balance || 0,
      pro.avg_rating || 0,
      pro.total_reviews || 0,
      new Date(pro.created_at).toLocaleDateString('tr-TR')
    ])

    const csvContent = "\uFEFF" + [headers.join(","), ...rows.map(r => r.join(","))].join("\n")
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement("a")
    link.setAttribute("href", url)
    link.setAttribute("download", `ustalar_listesi_${new Date().toISOString().split('T')[0]}.csv`)
    link.style.visibility = 'hidden'
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
  }

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[300px]">
        <div className="animate-spin h-8 w-8 border-4 border-cyan-500 border-t-transparent rounded-full mb-3" />
        <p className="text-muted-foreground text-sm">Ustalar yükleniyor...</p>
      </div>
    )
  }

  return (
    <div className="space-y-8 relative">
      {/* Title */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold text-white tracking-tight flex items-center gap-2">
            <span>Usta Yönetimi</span>
            <Users className="h-6 w-6 text-cyan-500" />
          </h1>
          <p className="text-muted-foreground text-sm mt-1">Sistemdeki tüm kayıtlı ustaları listeleyin, arama yapın, bakiyelerini ve onay durumlarını düzenleyin.</p>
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
          <div className="relative w-80">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-500 h-4.5 w-4.5" />
            <Input
              type="text"
              placeholder="İsim, e-posta veya şehir ara..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-10 h-11 bg-gray-950 border-white/10 text-white rounded-xl placeholder:text-gray-600 focus-visible:ring-cyan-500/30 text-sm"
            />
          </div>

          {/* Filter Status Tabs */}
          <div className="flex bg-gray-950 p-1 rounded-xl border border-white/5 w-auto">
            {[
              { id: 'all', label: 'Tümü' },
              { id: 'active', label: 'Aktif / Onaylı' },
              { id: 'pending', label: 'Onay Bekleyen' },
              { id: 'rejected', label: 'Reddedilenler' },
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setStatusFilter(tab.id as any)}
                className={`
                  px-5 py-2 rounded-lg text-xs font-bold tracking-wide transition-all border-0 cursor-pointer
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
              <Badge className="bg-cyan-500/10 text-cyan-400 border-cyan-500/20">{filteredPros.length} Usta</Badge>
            </Button>
          </DrawerTrigger>
          <DrawerContent className="bg-slate-950 border-slate-800 text-slate-100">
            <div className="mx-auto w-full max-w-sm p-4 space-y-6">
              <div>
                <label className="text-xs font-bold text-muted-foreground uppercase tracking-wider mb-2 block">Usta Ara</label>
                <div className="relative">
                  <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-500 h-4.5 w-4.5" />
                  <Input
                    type="text"
                    placeholder="İsim, e-posta..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    className="pl-10 h-12 bg-gray-900 border-white/10 text-white rounded-xl placeholder:text-gray-600"
                  />
                </div>
              </div>
              
              <div>
                <label className="text-xs font-bold text-muted-foreground uppercase tracking-wider mb-2 block">Durum</label>
                <div className="grid grid-cols-2 gap-2">
                  {[
                    { id: 'all', label: 'Tümü' },
                    { id: 'active', label: 'Aktif / Onaylı' },
                    { id: 'pending', label: 'Onay Bekleyen' },
                    { id: 'rejected', label: 'Reddedilenler' },
                  ].map((tab) => (
                    <button
                      key={`mob-${tab.id}`}
                      onClick={() => setStatusFilter(tab.id as any)}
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
                  <Button className="w-full bg-blue-600 hover:bg-blue-700 text-white h-12 rounded-xl">Sonuçları Gör ({filteredPros.length})</Button>
                </DrawerClose>
              </DrawerFooter>
            </div>
          </DrawerContent>
        </Drawer>
      </div>

      {/* Professionals List */}
      <div className="grid gap-4">
        {filteredPros.length === 0 ? (
          <Card className="border border-dashed border-white/10 bg-gray-950 py-12 text-center text-gray-500">
            Aradığınız kriterlere uygun usta bulunamadı.
          </Card>
        ) : (
          filteredPros.map((pro) => (
            <Card key={pro.id} className={`border border-white/5 bg-gray-900 shadow-lg hover:border-white/10 transition-all ${!pro.is_active ? 'ring-1 ring-yellow-500/20' : ''}`}>
              <CardContent className="p-6 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
                
                {/* Details Section */}
                <div className="space-y-3 flex-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="font-extrabold text-white text-lg tracking-tight truncate">{pro.display_name}</h3>
                    {pro.status === 'REJECTED' ? (
                      <Badge className="bg-red-500/10 text-red-400 border-red-500/20 font-bold text-[10px]" title={pro.rejection_reason}>
                        ❌ REDDEDİLDİ
                      </Badge>
                    ) : pro.is_active ? (
                      <Badge className="bg-emerald-500/10 text-emerald-400 border-emerald-500/20 font-bold text-[10px]">
                        ✅ AKTİF
                      </Badge>
                    ) : (
                      <Badge className="bg-yellow-500/10 text-yellow-400 border-yellow-500/20 font-bold text-[10px]">
                        ⏳ ONAY BEKLİYOR
                      </Badge>
                    )}
                    
                    {/* Documents verified badge */}
                    {(pro.kbo_verified || pro.btw_verified) && (
                      <Badge className="bg-cyan-500/10 text-cyan-400 border-cyan-500/20 font-bold text-[10px] flex items-center gap-0.5">
                        <ShieldCheck className="h-3 w-3" /> VERIFIED
                      </Badge>
                    )}
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-y-2 gap-x-6 text-xs text-muted-foreground font-medium">
                    <div className="truncate">📧 <span className="hover:underline">{pro.profiles?.email}</span></div>
                    <div>📍 {pro.city} ({pro.postal_code})</div>
                    <div>📞 {pro.phone}</div>
                    {pro.kbo_number && <div className="text-muted-foreground">🏢 KBO: <span className="text-cyan-400 font-bold">{pro.kbo_number}</span></div>}
                    {pro.btw_number && <div className="text-muted-foreground">📊 BTW: <span className="text-blue-400 font-bold">{pro.btw_number}</span></div>}
                    <div className="flex items-center gap-1 text-yellow-500">
                      🪙 <span className="font-extrabold text-white">{pro.token_balance} token</span>
                    </div>
                  </div>
                </div>

                {/* Actions Section */}
                <div className="flex flex-wrap gap-2 w-full lg:w-auto shrink-0 justify-end border-t lg:border-t-0 pt-4 lg:pt-0 border-white/5">
                  <Link href={`/${locale}/admin/professionals/${pro.id}`}>
                    <Button variant="outline" size="sm" className="h-9 border-white/10 hover:bg-white/5 text-muted-foreground rounded-lg text-xs font-bold flex items-center gap-1">
                      <span>Profili İncele</span>
                      <ChevronRight className="h-3.5 w-3.5" />
                    </Button>
                  </Link>

                  <Button
                    size="sm"
                    variant="outline"
                    className="h-9 border-white/10 hover:bg-white/5 text-cyan-400 hover:text-cyan-300 rounded-lg text-xs font-bold flex items-center gap-1"
                    onClick={() => setSelectedPro(pro)}
                  >
                    <Plus className="h-3.5 w-3.5" />
                    <span>Token Ekle/Çıkar</span>
                  </Button>

                  {!pro.is_active ? (
                    <Button
                      size="sm"
                      className="h-9 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-xs font-bold"
                      onClick={() => handleApprove(pro.id)}
                      disabled={actionLoading === pro.id}
                    >
                      {actionLoading === pro.id ? '...' : 'Onayla & Başlat'}
                    </Button>
                  ) : (
                    <Button
                      size="sm"
                      variant="outline"
                      className="h-9 text-red-500 border-red-500/25 hover:bg-red-500/5 rounded-lg text-xs font-bold"
                      onClick={() => handleDeactivate(pro.id, pro.is_active)}
                      disabled={actionLoading === pro.id}
                    >
                      {actionLoading === pro.id ? '...' : 'Hesabı Durdur'}
                    </Button>
                  )}
                </div>
              </CardContent>
            </Card>
          ))
        )}
      </div>

      {/* Manual Token Adjustment Popover (Absolute center card acting as modal) */}
      {selectedPro && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <Card className="w-full max-w-md bg-gray-900 border-white/10 text-white shadow-2xl">
            <CardHeader className="border-b border-white/5 pb-4">
              <CardTitle className="text-lg font-extrabold flex items-center gap-2">
                <Coins className="h-5 w-5 text-yellow-500" />
                Token Bakiyesi Ayarla
              </CardTitle>
              <CardDescription className="text-muted-foreground text-xs">
                {selectedPro.display_name} isimli ustanın token bakiyesini doğrudan düzenleyin.
              </CardDescription>
            </CardHeader>
            <CardContent className="pt-6">
              <form onSubmit={handleAdjustTokens} className="space-y-4">
                <div className="space-y-2">
                  <Label className="text-xs text-muted-foreground font-bold uppercase tracking-wider">Mevcut Bakiye</Label>
                  <div className="text-2xl font-black flex items-center gap-1.5 text-yellow-500">
                    🪙 {selectedPro.token_balance} token
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="tokenAmount" className="text-xs text-muted-foreground font-bold uppercase tracking-wider">Miktar Değişimi *</Label>
                  <Input
                    id="tokenAmount"
                    type="number"
                    required
                    placeholder="Örn: 10 (Ekle) veya -5 (Çıkar)"
                    value={tokenAmount}
                    onChange={(e) => setTokenAmount(e.target.value)}
                    className="h-11 bg-gray-950 border-white/10 text-white rounded-xl placeholder:text-gray-600 focus-visible:ring-cyan-500/30"
                  />
                  <p className="text-[10px] text-gray-500">Pozitif sayılar bakiye ekler, negatif sayılar bakiyeyi azaltır.</p>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="tokenReason" className="text-xs text-muted-foreground font-bold uppercase tracking-wider">İşlem Gerekçesi *</Label>
                  <Input
                    id="tokenReason"
                    type="text"
                    required
                    placeholder="Örn: Destek telafisi, Manuel paket alımı vb."
                    value={tokenReason}
                    onChange={(e) => setTokenReason(e.target.value)}
                    className="h-11 bg-gray-950 border-white/10 text-white rounded-xl placeholder:text-gray-600 focus-visible:ring-cyan-500/30"
                  />
                </div>

                <div className="flex gap-3 pt-4 border-t border-white/5">
                  <Button
                    type="button"
                    variant="ghost"
                    className="flex-1 border border-white/10 hover:bg-white/5 text-muted-foreground rounded-xl font-bold h-11"
                    onClick={() => setSelectedPro(null)}
                  >
                    Vazgeç
                  </Button>
                  <Button
                    type="submit"
                    className="flex-1 bg-gradient-to-r from-blue-600 to-cyan-500 hover:from-blue-700 hover:to-cyan-600 text-white rounded-xl font-bold h-11 shadow-lg shadow-cyan-500/20 border-0"
                    disabled={tokenLoading}
                  >
                    {tokenLoading ? 'Kaydediliyor...' : 'Bakiyeyi Güncelle'}
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  )
}