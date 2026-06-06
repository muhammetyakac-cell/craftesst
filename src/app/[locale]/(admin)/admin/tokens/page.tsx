'use client'

import { use, useState, useEffect } from 'react'
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Badge } from "@/components/ui/badge"
import { 
  Coins, 
  Search, 
  ArrowUpRight, 
  ArrowDownLeft, 
  Filter,
  Sparkles,
  UserPlus,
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
import { adjustProfessionalTokens } from '@/app/actions/admin/tokens'

export default function TokenLedgerPage({
  params,
}: {
  params: Promise<{ locale: string }>
}) {
  const { locale } = use(params)
  const supabase = createClient()

  const [loading, setLoading] = useState(true)
  const [transactions, setTransactions] = useState<any[]>([])
  const [professionals, setProfessionals] = useState<any[]>([])
  
  // Campaign Settings
  const [campaignSettings, setCampaignSettings] = useState<any>(null)
  const [updatingCampaign, setUpdatingCampaign] = useState(false)
  
  // Search and Filters
  const [search, setSearch] = useState('')
  const [typeFilter, setTypeFilter] = useState<string>('all')

  // Award Token Form state
  const [targetProId, setTargetProId] = useState('')
  const [proSearch, setProSearch] = useState('')
  const [tokenAmount, setTokenAmount] = useState('')
  const [tokenReason, setTokenReason] = useState('')
  const [formLoading, setFormLoading] = useState(false)

  const loadData = async () => {
    setLoading(true)
    try {
      // 1. Fetch transactions log
      const { data: txs } = await supabase
        .from('token_transactions')
        .select('*, professionals(display_name, profiles(email))')
        .order('created_at', { ascending: false })

      setTransactions(txs || [])

      // 2. Fetch professionals for the select dropdown
      const { data: pros } = await supabase
        .from('professionals')
        .select('id, display_name, profiles(email)')
        .eq('is_active', true)

      setProfessionals(pros || [])

      // 3. Fetch campaign settings
      const { data: settings } = await supabase
        .from('campaign_settings')
        .select('*')
        .eq('id', 1)
        .single()

      setCampaignSettings(settings || null)
    } catch (err) {
      console.error("Error loading token ledger:", err)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadData()
  }, [supabase])

  const handleToggleCampaign = async (type: 'weekly' | 'monthly') => {
    if (!campaignSettings) return
    setUpdatingCampaign(true)
    
    const nextWeekly = type === 'weekly' ? !campaignSettings.weekly_gift_enabled : campaignSettings.weekly_gift_enabled
    const nextMonthly = type === 'monthly' ? !campaignSettings.monthly_gift_enabled : campaignSettings.monthly_gift_enabled
    
    const { updateCampaignSettings } = await import('@/app/actions/admin/tokens')
    const res = await updateCampaignSettings(nextWeekly, nextMonthly)
    
    if (res.success) {
      setCampaignSettings((prev: any) => ({
        ...prev,
        weekly_gift_enabled: nextWeekly,
        monthly_gift_enabled: nextMonthly
      }))
    } else {
      alert("Hata: " + res.error)
    }
    setUpdatingCampaign(false)
  }

  const handleAwardTokens = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!targetProId) {
      alert("Lütfen bir usta seçin.")
      return
    }

    const amount = parseInt(tokenAmount)
    if (isNaN(amount) || amount === 0) {
      alert("Lütfen geçerli bir bakiye girin.")
      return
    }

    setFormLoading(true)
    const res = await adjustProfessionalTokens(
      targetProId, 
      amount, 
      tokenReason || "Admin Tarafından Manuel Hediye",
      amount > 0 ? 'GIFT' : 'SPEND'
    )

    if (res.success) {
      alert("Token işlemi başarıyla gerçekleştirildi ve bakiyeler güncellendi!")
      setTokenAmount('')
      setTokenReason('')
      setTargetProId('')
      setProSearch('')
      loadData()
    } else {
      alert("Hata: " + res.error)
    }
    setFormLoading(false)
  }

  // Filter professionals in award form dropdown
  const filteredProOptions = professionals.filter((pro) => {
    return pro.display_name?.toLowerCase().includes(proSearch.toLowerCase()) ||
      pro.profiles?.email?.toLowerCase().includes(proSearch.toLowerCase())
  })

  // Filter transactions ledger
  const filteredTxs = transactions.filter((tx) => {
    const matchesSearch = 
      tx.professionals?.display_name?.toLowerCase().includes(search.toLowerCase()) ||
      tx.professionals?.profiles?.email?.toLowerCase().includes(search.toLowerCase()) ||
      tx.package_name?.toLowerCase().includes(search.toLowerCase()) ||
      false

    if (typeFilter !== 'all') {
      return matchesSearch && tx.type === typeFilter
    }
    return matchesSearch
  })

  const exportToCSV = () => {
    const headers = ["ID", "Usta Gorunur Ad", "Usta E-posta", "Islem Turu", "Miktar", "Onceki Bakiye", "Sonraki Bakiye", "Aciklama/Gerekce", "Odenen Tutar (EUR)", "Tarih"]
    const rows = filteredTxs.map(tx => [
      tx.id,
      `"${(tx.professionals?.display_name || '').replace(/"/g, '""')}"`,
      tx.professionals?.profiles?.email || '',
      tx.type || '',
      tx.amount || 0,
      tx.balance_before || 0,
      tx.balance_after || 0,
      `"${(tx.package_name || '').replace(/"/g, '""')}"`,
      tx.amount_paid || '',
      new Date(tx.created_at).toLocaleString('tr-TR')
    ])

    const csvContent = "\uFEFF" + [headers.join(","), ...rows.map(r => r.join(","))].join("\n")
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement("a")
    link.setAttribute("href", url)
    link.setAttribute("download", `token_islemleri_ledger_${new Date().toISOString().split('T')[0]}.csv`)
    link.style.visibility = 'hidden'
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
  }

  const getTxTypeBadge = (type: string) => {
    switch (type) {
      case 'PURCHASE':
        return <Badge className="bg-emerald-500/10 text-emerald-400 border-emerald-500/20 font-extrabold text-[10px] tracking-wide">SATIN ALMA</Badge>
      case 'SPEND':
        return <Badge className="bg-red-500/10 text-red-400 border-red-500/20 font-extrabold text-[10px] tracking-wide">HARCAMA</Badge>
      case 'GIFT':
        return <Badge className="bg-blue-500/10 text-blue-400 border-blue-500/20 font-extrabold text-[10px] tracking-wide">HEDİYE</Badge>
      case 'EXPIRE':
        return <Badge className="bg-gray-500/10 text-muted-foreground border-gray-500/20 font-extrabold text-[10px] tracking-wide">SÜRE AŞIMI</Badge>
      default:
        return <Badge>{type}</Badge>
    }
  }

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[300px]">
        <div className="animate-spin h-8 w-8 border-4 border-cyan-500 border-t-transparent rounded-full mb-3" />
        <p className="text-muted-foreground text-sm">Token işlemleri yükleniyor...</p>
      </div>
    )
  }

  return (
    <div className="space-y-8">
      {/* Title */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold text-white tracking-tight flex items-center gap-2">
            <span>Token İşlemleri</span>
            <Coins className="h-6 w-6 text-cyan-500" />
          </h1>
          <p className="text-muted-foreground text-sm mt-1">Platform genelindeki satın alma, teklif açma ve hediye bakiyeleri izleyin. Ustaya manuel token ataması gerçekleştirin.</p>
        </div>
        <Button
          onClick={exportToCSV}
          className="sm:w-auto bg-gray-900 border border-white/10 hover:bg-white/5 text-muted-foreground rounded-xl font-bold h-11 flex items-center gap-1.5 self-end sm:self-center"
        >
          <Download className="h-4.5 w-4.5" />
          <span>CSV Olarak Aktar</span>
        </Button>
      </div>

      {/* Grid: Award Form & Stats */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Award Form */}
        <Card className="lg:col-span-2 border border-white/5 bg-gray-900 shadow-xl">
          <CardHeader className="border-b border-white/5 pb-4">
            <CardTitle className="text-lg font-bold text-white flex items-center gap-2">
              <Sparkles className="h-5 w-5 text-yellow-500" />
              Manuel Token Tanımlama / Hediye
            </CardTitle>
            <CardDescription className="text-muted-foreground text-xs">
              Seçilen usta hesabına manuel olarak artı bakiye ekleyebilir veya ceza/iptal durumlarında eksi bakiye yansıtabilirsiniz.
            </CardDescription>
          </CardHeader>
          <CardContent className="pt-6">
            <form onSubmit={handleAwardTokens} className="space-y-5">
              
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                
                {/* Select Professional */}
                <div className="space-y-2 relative">
                  <Label className="text-xs text-muted-foreground font-bold uppercase tracking-wider">Hedef Usta Seçin *</Label>
                  <Input
                    type="text"
                    placeholder="Usta veya e-posta ara..."
                    value={proSearch}
                    onChange={(e) => {
                      setProSearch(e.target.value)
                      if (targetProId) setTargetProId('')
                    }}
                    className="h-11 bg-gray-950 border-white/10 text-white rounded-xl placeholder:text-gray-600 focus-visible:ring-cyan-500/30 text-sm"
                  />
                  {proSearch && !targetProId && (
                    <div className="absolute left-0 right-0 top-full mt-1 bg-gray-950 border border-white/10 rounded-xl max-h-48 overflow-y-auto z-50 shadow-2xl">
                      {filteredProOptions.length === 0 ? (
                        <p className="p-3 text-xs text-gray-500 text-center">Eşleşen usta bulunamadı.</p>
                      ) : (
                        filteredProOptions.map((p) => (
                          <button
                            key={p.id}
                            type="button"
                            onClick={() => {
                              setTargetProId(p.id)
                              setProSearch(p.display_name)
                            }}
                            className="w-full text-left p-3 hover:bg-white/5 text-xs text-white border-0 bg-transparent cursor-pointer border-b border-white/5 font-semibold flex flex-col gap-0.5"
                          >
                            <span>{p.display_name}</span>
                            <span className="text-[10px] text-gray-500">{p.profiles?.email}</span>
                          </button>
                        ))
                      )}
                    </div>
                  )}
                  {targetProId && (
                    <Badge className="bg-cyan-500/10 text-cyan-400 border-cyan-500/25 mt-1 font-bold">
                      Seçildi: {proSearch}
                    </Badge>
                  )}
                </div>

                {/* Token Amount */}
                <div className="space-y-2">
                  <Label htmlFor="globalTokenAmount" className="text-xs text-muted-foreground font-bold uppercase tracking-wider">Değişim Miktarı *</Label>
                  <Input
                    id="globalTokenAmount"
                    type="number"
                    required
                    placeholder="Örn: 10 veya -5"
                    value={tokenAmount}
                    onChange={(e) => setTokenAmount(e.target.value)}
                    className="h-11 bg-gray-950 border-white/10 text-white rounded-xl placeholder:text-gray-600 focus-visible:ring-cyan-500/30 text-sm"
                  />
                </div>
              </div>

              {/* Reason */}
              <div className="space-y-2">
                <Label htmlFor="globalTokenReason" className="text-xs text-muted-foreground font-bold uppercase tracking-wider">Gerekçe / Paket Adı *</Label>
                <Input
                  id="globalTokenReason"
                  type="text"
                  required
                  placeholder="Örn: Destek telafisi, Hoşgeldin hediyesi, Manuel satın alım..."
                  value={tokenReason}
                  onChange={(e) => setTokenReason(e.target.value)}
                  className="h-11 bg-gray-950 border-white/10 text-white rounded-xl placeholder:text-gray-600 focus-visible:ring-cyan-500/30 text-sm"
                />
              </div>

              <div className="flex justify-end pt-2">
                <Button
                  type="submit"
                  className="w-full sm:w-auto px-8 bg-gradient-to-r from-blue-600 to-cyan-500 hover:from-blue-700 hover:to-cyan-600 text-white font-bold h-11 rounded-xl shadow-lg shadow-cyan-500/20 border-0 flex items-center gap-1.5"
                  disabled={formLoading || !targetProId}
                >
                  <UserPlus className="h-4.5 w-4.5" />
                  {formLoading ? 'Gönderiliyor...' : 'Token Tanımla'}
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>

        {/* Info & Campaigns Column */}
        <div className="space-y-8">
          {/* Campaign Toggles Card */}
          <Card className="border border-white/5 bg-gray-900 shadow-xl">
            <CardHeader className="border-b border-white/5 pb-4">
              <CardTitle className="text-lg font-bold text-white flex items-center gap-2">
                <Sparkles className="h-5 w-5 text-cyan-500" />
                Hediye Token Kampanyaları
              </CardTitle>
              <CardDescription className="text-muted-foreground text-xs">
                Otomatik cron işleri ile dağıtılan hediye token kampanyalarını aktif/pasif hale getirin.
              </CardDescription>
            </CardHeader>
            <CardContent className="pt-6 space-y-4">
              {/* Weekly Campaign */}
              <div className="flex items-center justify-between gap-4 p-3.5 bg-gray-950 rounded-xl border border-white/5">
                <div className="space-y-1">
                  <p className="text-xs font-bold text-white">Haftalık Hediye Kampanyası</p>
                  <p className="text-[10px] text-muted-foreground leading-relaxed">Aktif ustalara her Pazartesi +3 token tanımlanır.</p>
                </div>
                <button
                  type="button"
                  disabled={updatingCampaign || !campaignSettings}
                  onClick={() => handleToggleCampaign('weekly')}
                  className={`px-3.5 py-2 rounded-xl text-[10px] font-black tracking-wider uppercase transition-all cursor-pointer border-0 ${
                    campaignSettings?.weekly_gift_enabled
                      ? 'bg-emerald-500 text-white shadow-lg shadow-emerald-500/25 hover:bg-emerald-600'
                      : 'bg-gray-800 text-muted-foreground hover:bg-gray-700'
                  }`}
                >
                  {campaignSettings?.weekly_gift_enabled ? 'AKTİF' : 'PASİF'}
                </button>
              </div>

              {/* Monthly Campaign */}
              <div className="flex items-center justify-between gap-4 p-3.5 bg-gray-950 rounded-xl border border-white/5">
                <div className="space-y-1">
                  <p className="text-xs font-bold text-white">Aylık Hediye Kampanyası</p>
                  <p className="text-[10px] text-muted-foreground leading-relaxed">Aktif ustalara her ayın 1'inde +10 token tanımlanır.</p>
                </div>
                <button
                  type="button"
                  disabled={updatingCampaign || !campaignSettings}
                  onClick={() => handleToggleCampaign('monthly')}
                  className={`px-3.5 py-2 rounded-xl text-[10px] font-black tracking-wider uppercase transition-all cursor-pointer border-0 ${
                    campaignSettings?.monthly_gift_enabled
                      ? 'bg-emerald-500 text-white shadow-lg shadow-emerald-500/25 hover:bg-emerald-600'
                      : 'bg-gray-800 text-muted-foreground hover:bg-gray-700'
                  }`}
                >
                  {campaignSettings?.monthly_gift_enabled ? 'AKTİF' : 'PASİF'}
                </button>
              </div>
            </CardContent>
          </Card>

          {/* Info Card */}
          <Card className="border border-white/5 bg-gray-900 shadow-xl">
            <CardHeader className="border-b border-white/5 pb-4">
              <CardTitle className="text-lg font-bold text-white flex items-center gap-2">
                <Filter className="h-5 w-5 text-cyan-500" />
                Sistem Kuralları
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-6 space-y-4 text-xs text-muted-foreground leading-relaxed">
              <p>
                1. **Hoşgeldin Hediyesi**: Bir usta başvurusu onaylandığında sisteme otomatik olarak bir **GIFT** işlemi yazılır ve ustanın bakiyesine **+3 token** tanımlanır.
              </p>
              <p>
                2. **Harcama (Spend)**: Ustalar kilitli iletişim bilgilerini açtıklarında, kategorinin token maliyetine göre otomatik **SPEND** işlemi gerçekleşir.
              </p>
              <p>
                3. **Stripe Satın Alımları**: Cüzdan üzerinden satın alınan token paketleri otomatik olarak sisteme **PURCHASE** türünde, Stripe Session ID'si ve EUR ödeme miktarıyla işlenir.
              </p>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Transactions Ledger */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-bold text-white flex items-center gap-2">
            <span className="h-5 w-1 bg-cyan-500 rounded-full" />
            Platform Token İşlem Defteri ({filteredTxs.length})
          </h2>
        </div>

        {/* Ledger Filter and Search - Desktop */}
        <Card className="hidden xl:block border border-white/5 bg-gray-900 shadow-xl">
          <CardContent className="p-6 flex flex-row gap-4 items-center justify-between">
            {/* Search */}
            <div className="relative w-80">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-500 h-4.5 w-4.5" />
              <Input
                type="text"
                placeholder="Usta ismi veya açıklama ara..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pl-10 h-11 bg-gray-950 border-white/10 text-white rounded-xl placeholder:text-gray-600 focus-visible:ring-cyan-500/30 text-sm"
              />
            </div>

            {/* Filter Tx Type Tabs */}
            <div className="flex bg-gray-950 p-1 rounded-xl border border-white/5 w-auto overflow-x-auto">
              {[
                { id: 'all', label: 'Tümü' },
                { id: 'PURCHASE', label: 'Satın Alma' },
                { id: 'SPEND', label: 'Harcama' },
                { id: 'GIFT', label: 'Hediye' },
                { id: 'EXPIRE', label: 'Süre Aşımı' },
              ].map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setTypeFilter(tab.id)}
                  className={`
                    px-4 py-2 rounded-lg text-xs font-bold tracking-wide transition-all border-0 cursor-pointer whitespace-nowrap
                    ${typeFilter === tab.id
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
                <Badge className="bg-cyan-500/10 text-cyan-400 border-cyan-500/20">{filteredTxs.length} Sonuç</Badge>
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
                      placeholder="Usta veya açıklama ara..."
                      value={search}
                      onChange={(e) => setSearch(e.target.value)}
                      className="pl-10 h-12 bg-gray-900 border-white/10 text-white rounded-xl placeholder:text-gray-600"
                    />
                  </div>
                </div>
                
                <div>
                  <label className="text-xs font-bold text-muted-foreground uppercase tracking-wider mb-2 block">İşlem Türü</label>
                  <div className="grid grid-cols-2 gap-2">
                    {[
                      { id: 'all', label: 'Tümü' },
                      { id: 'PURCHASE', label: 'Satın Alma' },
                      { id: 'SPEND', label: 'Harcama' },
                      { id: 'GIFT', label: 'Hediye' },
                      { id: 'EXPIRE', label: 'Süre Aşımı' },
                    ].map((tab) => (
                      <button
                        key={`mob-${tab.id}`}
                        onClick={() => setTypeFilter(tab.id)}
                        className={`
                          h-10 rounded-lg text-xs font-bold transition-all border
                          ${typeFilter === tab.id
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
                    <Button className="w-full bg-blue-600 hover:bg-blue-700 text-white h-12 rounded-xl">Sonuçları Gör ({filteredTxs.length})</Button>
                  </DrawerClose>
                </DrawerFooter>
              </div>
            </DrawerContent>
          </Drawer>
        </div>

        {/* Ledger Logs Table */}
        <Card className="border border-white/5 bg-gray-900 shadow-xl overflow-hidden">
          <CardContent className="p-0">
            {filteredTxs.length === 0 ? (
              <p className="p-8 text-center text-gray-500 text-sm">İşlem geçmişi bulunmuyor.</p>
            ) : (
              <div className="overflow-x-auto">
                {/* Desktop Table View */}
                <table className="hidden lg:table w-full text-left border-collapse text-sm">
                  <thead>
                    <tr className="bg-gray-950 text-muted-foreground text-xs font-bold uppercase tracking-wider border-b border-white/5">
                      <th className="py-4 px-5">Usta</th>
                      <th className="py-4 px-5">Tarih</th>
                      <th className="py-4 px-5">İşlem Türü</th>
                      <th className="py-4 px-5 text-right">Miktar</th>
                      <th className="py-4 px-5 text-right">Önceki Bakiye</th>
                      <th className="py-4 px-5 text-right">Sonraki Bakiye</th>
                      <th className="py-4 px-5">Açıklama / Paket</th>
                      <th className="py-4 px-5">Ödenen Tutar</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/5">
                    {filteredTxs.map((tx) => (
                      <tr key={tx.id} className="hover:bg-white/[0.01] transition-colors">
                        <td className="py-4 px-5 font-semibold text-muted-foreground">
                          <div className="flex flex-col gap-0.5 max-w-xs">
                            <span className="truncate">{tx.professionals?.display_name || 'Usta Silinmiş'}</span>
                            <span className="text-[10px] text-gray-500 font-bold truncate">{tx.professionals?.profiles?.email}</span>
                          </div>
                        </td>
                        <td className="py-4 px-5 font-medium text-muted-foreground">
                          {new Date(tx.created_at).toLocaleString('tr-TR')}
                        </td>
                        <td className="py-4 px-5">{getTxTypeBadge(tx.type)}</td>
                        <td className={`py-4 px-5 text-right font-black ${tx.amount >= 0 ? 'text-emerald-400' : 'text-red-400'}`}>
                          {tx.amount >= 0 ? `+${tx.amount}` : tx.amount}
                        </td>
                        <td className="py-4 px-5 text-right font-bold text-gray-500">{tx.balance_before}</td>
                        <td className="py-4 px-5 text-right font-bold text-muted-foreground">{tx.balance_after}</td>
                        <td className="py-4 px-5 text-xs text-muted-foreground font-medium max-w-xs truncate">
                          {tx.package_name || '-'}
                        </td>
                        <td className="py-4 px-5 text-right font-bold text-emerald-400">
                          {tx.amount_paid ? `€${tx.amount_paid.toFixed(2)}` : '-'}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>

                {/* Mobile/Tablet Card View */}
                <div className="lg:hidden p-4 grid gap-4 bg-gray-950">
                  {filteredTxs.map((tx) => (
                    <div key={tx.id} className="bg-gray-900 border border-white/10 rounded-xl p-4 space-y-4 shadow-sm relative">
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex flex-col gap-0.5 min-w-0">
                          <span className="font-bold text-white text-sm truncate">{tx.professionals?.display_name || 'Usta Silinmiş'}</span>
                          <span className="text-[10px] text-gray-500 font-bold truncate">{tx.professionals?.profiles?.email}</span>
                        </div>
                        <div className="shrink-0">{getTxTypeBadge(tx.type)}</div>
                      </div>
                      
                      <div className="bg-gray-950/50 rounded-lg p-3 border border-white/5 space-y-2 text-xs">
                        <div className="flex justify-between items-center pb-2 border-b border-white/5">
                          <span className="text-gray-500 font-bold">İşlem Tarihi:</span>
                          <span className="text-muted-foreground font-semibold">{new Date(tx.created_at).toLocaleString('tr-TR', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' })}</span>
                        </div>
                        
                        <div className="flex justify-between items-center">
                          <span className="text-gray-500 font-bold">Miktar:</span>
                          <span className={`font-black text-sm ${tx.amount >= 0 ? 'text-emerald-400' : 'text-red-400'}`}>
                            {tx.amount >= 0 ? `+${tx.amount}` : tx.amount} Token
                          </span>
                        </div>
                        
                        <div className="flex justify-between items-center">
                          <span className="text-gray-500 font-bold">Bakiye (Önce/Sonra):</span>
                          <span className="text-muted-foreground font-semibold">
                            {tx.balance_before} <span className="text-gray-600 mx-1">→</span> {tx.balance_after}
                          </span>
                        </div>
                        
                        {tx.package_name && (
                          <div className="flex justify-between items-start gap-4 pt-2 border-t border-white/5 mt-2">
                            <span className="text-gray-500 font-bold shrink-0">Açıklama:</span>
                            <span className="text-muted-foreground font-semibold text-right line-clamp-2">{tx.package_name}</span>
                          </div>
                        )}
                        
                        {tx.amount_paid && (
                          <div className="flex justify-between items-center pt-2 border-t border-white/5">
                            <span className="text-gray-500 font-bold">Ödenen Tutar:</span>
                            <span className="text-emerald-400 font-bold">€{tx.amount_paid.toFixed(2)}</span>
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}