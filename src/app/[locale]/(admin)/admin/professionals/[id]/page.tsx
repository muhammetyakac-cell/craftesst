'use client'

import { use, useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import Image from 'next/image'
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Label } from "@/components/ui/label"
import { Input } from "@/components/ui/input"
import { 
  ArrowLeft, 
  ShieldAlert, 
  CheckCircle2, 
  XCircle, 
  Clock, 
  Coins, 
  Calendar,
  Building,
  CreditCard,
  UserCheck,
  HeartHandshake,
  Image as ImageIcon
} from 'lucide-react'
import { createClient } from '@/lib/supabase/client'
import { verifyProfessionalField, updateProfessionalActiveState } from '@/app/actions/admin/approvals'
import { adjustProfessionalTokens } from '@/app/actions/admin/tokens'
import { updateDocumentStatus } from '@/app/actions/documents'

export default function ProfessionalDetailsPage({
  params,
}: {
  params: Promise<{ locale: string; id: string }>
}) {
  const { locale, id } = use(params)
  const router = useRouter()
  const supabase = createClient()

  const [loading, setLoading] = useState(true)
  const [pro, setPro] = useState<any | null>(null)
  const [documents, setDocuments] = useState<any[]>([])
  const [transactions, setTransactions] = useState<any[]>([])
  const [actionLoading, setActionLoading] = useState<string | null>(null)

  // Token adjustment inline form
  const [tokenAmount, setTokenAmount] = useState('')
  const [tokenReason, setTokenReason] = useState('')
  const [tokenLoading, setTokenLoading] = useState(false)

  const loadData = async () => {
    setLoading(true)
    try {
      // Fetch professional details
      const { data: proData, error: proError } = await supabase
        .from('professionals')
        .select('*, profiles(email, full_name)')
        .eq('id', id)
        .single()

      if (proError || !proData) {
        console.error("Professional not found", proError)
        router.push(`/${locale}/admin/professionals`)
        return
      }

      setPro(proData)

      // Fetch uploaded documents
      const { data: docsData } = await supabase
        .from('professional_documents')
        .select('*')
        .eq('professional_id', id)
        .order('created_at', { ascending: false })
      
      setDocuments(docsData || [])

      // Fetch transaction logs for this professional
      const { data: txsData } = await supabase
        .from('token_transactions')
        .select('*')
        .eq('professional_id', id)
        .order('created_at', { ascending: false })

      setTransactions(txsData || [])
    } catch (err) {
      console.error("Error loading professional details:", err)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadData()
  }, [id, supabase])

  const handleToggleVerify = async (field: 'kbo_verified' | 'btw_verified' | 'id_verified' | 'insurance_verified', currentVal: boolean) => {
    setActionLoading(field)
    const res = await verifyProfessionalField(id, field, !currentVal)
    if (res.success) {
      // Update local state
      setPro((prev: any) => prev ? { ...prev, [field]: !currentVal } : null)
    } else {
      alert("Hata: " + res.error)
    }
    setActionLoading(null)
  }

  const handleToggleActive = async () => {
    const nextVal = !pro.is_active
    const confirmMsg = nextVal 
      ? "Bu ustanın hesabını aktif etmek/onaylamak istiyor musunuz?" 
      : "Bu ustanın hesabını durdurmak/askıya almak istediğinize emin misiniz?"
    
    if (!confirm(confirmMsg)) return

    setActionLoading('active')
    const res = await updateProfessionalActiveState(id, nextVal)
    if (res.success) {
      setPro((prev: any) => prev ? { ...prev, is_active: nextVal } : null)
    } else {
      alert("Hata: " + res.error)
    }
    setActionLoading(null)
  }

  const handleDocumentAction = async (docId: string, status: 'APPROVED' | 'REJECTED') => {
    let reason = ''
    if (status === 'REJECTED') {
      const input = prompt("Reddetme sebebini girin (Ustaya bildirilecektir):")
      if (input === null) return
      reason = input
    }

    setActionLoading(`doc-${docId}`)
    const res = await updateDocumentStatus(docId, status, reason)
    if (res.success) {
      setDocuments(prev => prev.map(d => d.id === docId ? { ...d, status, rejection_reason: reason } : d))
    } else {
      alert("Hata: " + res.error)
    }
    setActionLoading(null)
  }

  const handleTokenForm = async (e: React.FormEvent) => {
    e.preventDefault()
    const amount = parseInt(tokenAmount)
    if (isNaN(amount) || amount === 0) {
      alert("Lütfen geçerli bir token girin.")
      return
    }

    setTokenLoading(true)
    const res = await adjustProfessionalTokens(
      id, 
      amount, 
      tokenReason || "Admin Tarafından Manuel Düzeltme",
      amount > 0 ? 'GIFT' : 'SPEND'
    )

    if (res.success) {
      alert("Token başarıyla güncellendi!")
      setTokenAmount('')
      setTokenReason('')
      loadData()
    } else {
      alert("Hata: " + res.error)
    }
    setTokenLoading(false)
  }

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[300px]">
        <div className="animate-spin h-8 w-8 border-4 border-cyan-500 border-t-transparent rounded-full mb-3" />
        <p className="text-muted-foreground text-sm">Usta detayları yükleniyor...</p>
      </div>
    )
  }

  if (!pro) return <div className="text-muted-foreground">Usta bulunamadı.</div>

  const getTxTypeBadge = (type: string) => {
    switch (type) {
      case 'PURCHASE':
        return <Badge className="bg-emerald-500/10 text-emerald-400 border-emerald-500/20 font-bold">SATIN ALMA</Badge>
      case 'SPEND':
        return <Badge className="bg-red-500/10 text-red-400 border-red-500/20 font-bold">HARCAMA</Badge>
      case 'GIFT':
        return <Badge className="bg-blue-500/10 text-blue-400 border-blue-500/20 font-bold">HEDİYE</Badge>
      case 'EXPIRE':
        return <Badge className="bg-gray-500/10 text-muted-foreground border-gray-500/20 font-bold">SÜRE AŞIMI</Badge>
      default:
        return <Badge>{type}</Badge>
    }
  }

  return (
    <div className="space-y-8">
      {/* Back Button and Title */}
      <div className="flex flex-col gap-4">
        <div>
          <Link href={`/${locale}/admin/professionals`} className="inline-flex items-center text-xs font-bold text-muted-foreground hover:text-white transition-colors bg-transparent border-0 cursor-pointer mb-2">
            <ArrowLeft className="mr-1.5 h-3.5 w-3.5" /> Usta Listesine Dön
          </Link>
          <div className="flex flex-wrap items-center gap-3">
            <h1 className="text-3xl font-extrabold text-white tracking-tight leading-none">{pro.display_name}</h1>
            {pro.is_active ? (
              <Badge className="bg-emerald-500/10 text-emerald-400 border-emerald-500/20 font-extrabold text-xs px-3 py-1">
                ✅ ONAYLI / AKTIF
              </Badge>
            ) : (
              <Badge className="bg-yellow-500/10 text-yellow-400 border-yellow-500/20 font-extrabold text-xs px-3 py-1">
                ⏳ ONAY BEKLIYOR
              </Badge>
            )}
          </div>
          <p className="text-muted-foreground text-xs mt-1.5">Usta ID: {pro.id}</p>
        </div>
      </div>

      {/* Two Column Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Left Hand Details Column (2 width span) */}
        <div className="lg:col-span-2 space-y-8">
          
          {/* Profile Details Card */}
          <Card className="border border-white/5 bg-gray-900 shadow-xl">
            <CardHeader className="border-b border-white/5 pb-4">
              <CardTitle className="text-lg font-bold text-white">Profil Bilgileri</CardTitle>
            </CardHeader>
            <CardContent className="pt-6 space-y-6">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 text-sm">
                <div className="space-y-1">
                  <span className="text-xs text-gray-500 font-bold uppercase tracking-wider">Müşteri/Gerçek Adı</span>
                  <p className="text-white font-semibold">{pro.profiles?.full_name || 'Belirtilmemiş'}</p>
                </div>
                <div className="space-y-1">
                  <span className="text-xs text-gray-500 font-bold uppercase tracking-wider">E-posta Adresi</span>
                  <p className="text-white font-semibold truncate">{pro.profiles?.email}</p>
                </div>
                <div className="space-y-1">
                  <span className="text-xs text-gray-500 font-bold uppercase tracking-wider">Telefon</span>
                  <p className="text-white font-semibold">{pro.phone || 'Belirtilmemiş'}</p>
                </div>
                <div className="space-y-1">
                  <span className="text-xs text-gray-500 font-bold uppercase tracking-wider">Bölge / Şehir</span>
                  <p className="text-white font-semibold">{pro.city} ({pro.postal_code})</p>
                </div>
                <div className="space-y-1">
                  <span className="text-xs text-gray-500 font-bold uppercase tracking-wider">Diller</span>
                  <div className="flex gap-1.5 mt-1 flex-wrap">
                    {pro.languages && pro.languages.length > 0 ? (
                      pro.languages.map((lang: string, idx: number) => (
                        <Badge key={idx} variant="secondary" className="bg-gray-800 text-muted-foreground font-bold text-[10px]">{lang}</Badge>
                      ))
                    ) : (
                      <span className="text-gray-600 text-xs">Belirtilmemiş</span>
                    )}
                  </div>
                </div>
                <div className="space-y-1">
                  <span className="text-xs text-gray-500 font-bold uppercase tracking-wider">Kayıt Tarihi</span>
                  <p className="text-white font-semibold flex items-center gap-1.5">
                    <Calendar className="h-4 w-4 text-cyan-500" />
                    {new Date(pro.created_at).toLocaleDateString('tr-TR')}
                  </p>
                </div>
              </div>

              {pro.bio && (
                <div className="space-y-2 pt-4 border-t border-white/5 text-sm">
                  <span className="text-xs text-gray-500 font-bold uppercase tracking-wider">Hakkında / Biyografi</span>
                  <p className="text-muted-foreground whitespace-pre-wrap leading-relaxed bg-gray-950 p-4 rounded-xl ring-1 ring-white/5">{pro.bio}</p>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Reference Portfolio Images Card */}
          <Card className="border border-white/5 bg-gray-900 shadow-xl">
            <CardHeader className="border-b border-white/5 pb-4">
              <CardTitle className="text-lg font-bold text-white flex items-center gap-2">
                <ImageIcon className="h-5 w-5 text-cyan-500" />
                Referans Galeri / Portfolyo
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-6">
              {pro.portfolio_images && pro.portfolio_images.length > 0 ? (
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                  {pro.portfolio_images.map((url: string, idx: number) => (
                    <a 
                      key={idx} 
                      href={url} 
                      target="_blank" 
                      rel="noreferrer" 
                      className="aspect-square rounded-xl overflow-hidden border border-white/5 block hover:scale-[1.03] transition-all duration-200 bg-gray-950 relative group shadow-lg"
                    >
                      <Image src={url} alt="referans resmi" fill className="object-cover" sizes="(max-width: 768px) 50vw, 25vw" />
                      <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                        <span className="text-[10px] text-white font-bold bg-gray-950/80 px-2 py-1 rounded-md">Büyüt</span>
                      </div>
                    </a>
                  ))}
                </div>
              ) : (
                <div className="py-8 text-center text-gray-500 text-sm border border-dashed border-white/10 rounded-xl">
                  Usta henüz portfolyo referans görseli yüklememiş.
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Right Hand Actions and Verifications Column */}
        <div className="space-y-8">
          
          {/* Moderation Controls (Verify documents) */}
          <Card className="border border-white/5 bg-gray-900 shadow-xl">
            <CardHeader className="border-b border-white/5 pb-4">
              <CardTitle className="text-lg font-bold text-white flex items-center gap-2">
                <UserCheck className="h-5 w-5 text-emerald-500" />
                Belge Doğrulamaları
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-6 space-y-5">
              
              {/* KBO verify switch */}
              <div className="flex items-center justify-between p-3 rounded-xl bg-gray-950/50 border border-white/5">
                <div className="space-y-0.5">
                  <div className="text-xs font-bold text-white uppercase tracking-wider flex items-center gap-1.5">
                    <Building className="h-3.5 w-3.5 text-cyan-500" />
                    KBO Doğrulaması
                  </div>
                  <div className="text-[10px] text-cyan-400 font-bold">{pro.kbo_number || 'Numara Yok'}</div>
                </div>
                <label className="relative inline-flex items-center cursor-pointer">
                  <input
                    type="checkbox"
                    checked={pro.kbo_verified || false}
                    onChange={() => handleToggleVerify('kbo_verified', pro.kbo_verified || false)}
                    disabled={actionLoading === 'kbo_verified'}
                    className="sr-only peer"
                  />
                  <div className="w-9 h-5 bg-gray-800 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-gray-300 after:border-gray-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-emerald-600"></div>
                </label>
              </div>

              {/* BTW verify switch */}
              <div className="flex items-center justify-between p-3 rounded-xl bg-gray-950/50 border border-white/5">
                <div className="space-y-0.5">
                  <div className="text-xs font-bold text-white uppercase tracking-wider flex items-center gap-1.5">
                    <CreditCard className="h-3.5 w-3.5 text-blue-500" />
                    BTW Doğrulaması
                  </div>
                  <div className="text-[10px] text-blue-400 font-bold">{pro.btw_number || 'Numara Yok'}</div>
                </div>
                <label className="relative inline-flex items-center cursor-pointer">
                  <input
                    type="checkbox"
                    checked={pro.btw_verified || false}
                    onChange={() => handleToggleVerify('btw_verified', pro.btw_verified || false)}
                    disabled={actionLoading === 'btw_verified'}
                    className="sr-only peer"
                  />
                  <div className="w-9 h-5 bg-gray-800 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-gray-300 after:border-gray-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-emerald-600"></div>
                </label>
              </div>

              {/* ID Verified */}
              <div className="flex items-center justify-between p-3 rounded-xl bg-gray-950/50 border border-white/5">
                <div className="space-y-0.5">
                  <div className="text-xs font-bold text-white uppercase tracking-wider">Kimlik Doğrulaması</div>
                  <div className="text-[10px] text-gray-500">Pasaport / Kimlik Kartı</div>
                </div>
                <label className="relative inline-flex items-center cursor-pointer">
                  <input
                    type="checkbox"
                    checked={pro.id_verified || false}
                    onChange={() => handleToggleVerify('id_verified', pro.id_verified || false)}
                    disabled={actionLoading === 'id_verified'}
                    className="sr-only peer"
                  />
                  <div className="w-9 h-5 bg-gray-800 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-gray-300 after:border-gray-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-emerald-600"></div>
                </label>
              </div>

              {/* Insurance verified */}
              <div className="flex items-center justify-between p-3 rounded-xl bg-gray-950/50 border border-white/5">
                <div className="space-y-0.5">
                  <div className="text-xs font-bold text-white uppercase tracking-wider flex items-center gap-1.5">
                    <HeartHandshake className="h-3.5 w-3.5 text-pink-500" />
                    Mesleki Sigorta
                  </div>
                  <div className="text-[10px] text-gray-500">Kaza/Sorumluluk Sigortası</div>
                </div>
                <label className="relative inline-flex items-center cursor-pointer">
                  <input
                    type="checkbox"
                    checked={pro.insurance_verified || false}
                    onChange={() => handleToggleVerify('insurance_verified', pro.insurance_verified || false)}
                    disabled={actionLoading === 'insurance_verified'}
                    className="sr-only peer"
                  />
                  <div className="w-9 h-5 bg-gray-800 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-gray-300 after:border-gray-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-emerald-600"></div>
                </label>
              </div>

              {/* Uploaded Documents List */}
              {documents.length > 0 && (
                <div className="pt-4 border-t border-white/5 space-y-3">
                  <Label className="text-xs text-muted-foreground font-bold uppercase tracking-wider block">Yüklenen Resmi Belgeler</Label>
                  <div className="space-y-2">
                    {documents.map(doc => (
                      <div key={doc.id} className="p-3 bg-gray-950 rounded-xl border border-white/10 space-y-3">
                        <div className="flex items-center justify-between">
                          <span className="text-sm font-bold text-white">{doc.document_type} Belgesi</span>
                          <Badge variant={doc.status === 'APPROVED' ? 'default' : doc.status === 'REJECTED' ? 'destructive' : 'secondary'} className={doc.status === 'APPROVED' ? 'bg-emerald-500/20 text-emerald-400' : ''}>
                            {doc.status}
                          </Badge>
                        </div>
                        <div className="flex items-center gap-2">
                          <Button 
                            variant="secondary" 
                            size="sm" 
                            className="text-xs h-8 bg-gray-800 text-muted-foreground hover:bg-gray-700"
                            onClick={async () => {
                              // We need to fetch signed URL if private, but we set policy so admin can read.
                              // Admin is authenticated, so we can use createSignedUrl or download directly.
                              const { data } = await supabase.storage.from('professional-verifications').createSignedUrl(doc.file_url, 60);
                              if (data?.signedUrl) {
                                window.open(data.signedUrl, '_blank');
                              } else {
                                alert("Belge okunamadı.");
                              }
                            }}
                          >
                            Görüntüle/İndir
                          </Button>
                          {doc.status === 'PENDING' && (
                            <>
                              <Button 
                                size="sm" 
                                className="text-xs h-8 bg-emerald-600 hover:bg-emerald-700 text-white"
                                onClick={() => handleDocumentAction(doc.id, 'APPROVED')}
                                disabled={actionLoading === `doc-${doc.id}`}
                              >
                                Onayla
                              </Button>
                              <Button 
                                size="sm" 
                                className="text-xs h-8 bg-red-600 hover:bg-red-700 text-white"
                                onClick={() => handleDocumentAction(doc.id, 'REJECTED')}
                                disabled={actionLoading === `doc-${doc.id}`}
                              >
                                Reddet
                              </Button>
                            </>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Overall Account Activation */}
              <div className="pt-4 border-t border-white/5 space-y-3">
                <Label className="text-xs text-muted-foreground font-bold uppercase tracking-wider block">Hesap Durumu</Label>
                {pro.is_active ? (
                  <Button
                    onClick={handleToggleActive}
                    variant="outline"
                    className="w-full text-red-500 border-red-500/25 hover:bg-red-500/5 rounded-xl font-bold h-11"
                    disabled={actionLoading === 'active'}
                  >
                    {actionLoading === 'active' ? 'Yükleniyor...' : 'Hesabı Askıya Al / Durdur'}
                  </Button>
                ) : (
                  <Button
                    onClick={handleToggleActive}
                    className="w-full bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl font-bold h-11 shadow-lg shadow-emerald-500/10 border-0"
                    disabled={actionLoading === 'active'}
                  >
                    {actionLoading === 'active' ? 'Yükleniyor...' : 'Başvuruyu Onayla & Aktif Et'}
                  </Button>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Quick Token Management */}
          <Card className="border border-white/5 bg-gray-900 shadow-xl">
            <CardHeader className="border-b border-white/5 pb-4">
              <CardTitle className="text-lg font-bold text-white flex items-center gap-2">
                <Coins className="h-5 w-5 text-yellow-500" />
                Token İşlemi
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-6">
              <form onSubmit={handleTokenForm} className="space-y-4">
                <div className="space-y-1">
                  <span className="text-xs text-gray-500 font-bold uppercase tracking-wider">Mevcut Bakiyesi</span>
                  <div className="text-2xl font-black text-yellow-500 flex items-center gap-1">
                    🪙 {pro.token_balance} token
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="proTokenAmount" className="text-xs text-muted-foreground font-bold uppercase tracking-wider">Değişim Miktarı</Label>
                  <Input
                    id="proTokenAmount"
                    type="number"
                    required
                    placeholder="Örn: 10 veya -5"
                    value={tokenAmount}
                    onChange={(e) => setTokenAmount(e.target.value)}
                    className="h-10 bg-gray-950 border-white/10 text-white rounded-xl placeholder:text-gray-600 focus-visible:ring-cyan-500/30 text-sm"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="proTokenReason" className="text-xs text-muted-foreground font-bold uppercase tracking-wider">İşlem Gerekçesi</Label>
                  <Input
                    id="proTokenReason"
                    type="text"
                    required
                    placeholder="E-posta telafisi vb."
                    value={tokenReason}
                    onChange={(e) => setTokenReason(e.target.value)}
                    className="h-10 bg-gray-950 border-white/10 text-white rounded-xl placeholder:text-gray-600 focus-visible:ring-cyan-500/30 text-sm"
                  />
                </div>

                <Button
                  type="submit"
                  className="w-full bg-cyan-600 hover:bg-cyan-700 text-white font-bold h-11 rounded-xl shadow-lg shadow-cyan-500/10 border-0"
                  disabled={tokenLoading}
                >
                  {tokenLoading ? 'Kaydediliyor...' : 'Bakiyeyi Güncelle'}
                </Button>
              </form>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Token Transaction Logs specifically for this professional */}
      <div className="space-y-4">
        <h2 className="text-xl font-bold text-white flex items-center gap-2">
          <span className="h-5 w-1 bg-cyan-500 rounded-full" />
          Token İşlem Geçmişi ({transactions.length})
        </h2>

        <Card className="border border-white/5 bg-gray-900 shadow-xl overflow-hidden">
          <CardContent className="p-0">
            {transactions.length === 0 ? (
              <p className="p-8 text-center text-gray-500 text-sm">Bu ustaya ait herhangi bir token hareketi bulunmuyor.</p>
            ) : (
              <div className="overflow-x-auto">
                {/* Desktop Table View */}
                <table className="hidden lg:table w-full text-left border-collapse text-sm">
                  <thead>
                    <tr className="bg-gray-950 text-muted-foreground text-xs font-bold uppercase tracking-wider border-b border-white/5">
                      <th className="py-4 px-5">Tarih</th>
                      <th className="py-4 px-5">İşlem Türü</th>
                      <th className="py-4 px-5 text-right">Miktar</th>
                      <th className="py-4 px-5 text-right">Önceki Bakiye</th>
                      <th className="py-4 px-5 text-right">Sonraki Bakiye</th>
                      <th className="py-4 px-5">Paket / Gerekçe</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/5">
                    {transactions.map((tx) => (
                      <tr key={tx.id} className="hover:bg-white/[0.01] transition-colors">
                        <td className="py-4 px-5 font-semibold text-muted-foreground">
                          {new Date(tx.created_at).toLocaleString('tr-TR')}
                        </td>
                        <td className="py-4 px-5">{getTxTypeBadge(tx.type)}</td>
                        <td className={`py-4 px-5 text-right font-black ${tx.amount >= 0 ? 'text-emerald-400' : 'text-red-400'}`}>
                          {tx.amount >= 0 ? `+${tx.amount}` : tx.amount}
                        </td>
                        <td className="py-4 px-5 text-right font-bold text-muted-foreground">{tx.balance_before}</td>
                        <td className="py-4 px-5 text-right font-bold text-muted-foreground">{tx.balance_after}</td>
                        <td className="py-4 px-5 text-xs text-muted-foreground font-medium">
                          {tx.package_name || '-'}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>

                {/* Mobile/Tablet Card View */}
                <div className="lg:hidden block divide-y divide-white/5">
                  {transactions.map((tx) => (
                    <div key={tx.id} className="p-4 space-y-2">
                      <div className="flex justify-between items-center text-xs">
                        <span className="font-semibold text-muted-foreground">{new Date(tx.created_at).toLocaleString('tr-TR')}</span>
                        <span>{getTxTypeBadge(tx.type)}</span>
                      </div>
                      <div className="grid grid-cols-2 gap-2 text-xs text-muted-foreground">
                        <div>Miktar: <span className={`font-black ${tx.amount >= 0 ? 'text-emerald-400' : 'text-red-400'}`}>{tx.amount >= 0 ? `+${tx.amount}` : tx.amount}</span></div>
                        <div className="text-right">Açıklama: <span className="text-muted-foreground">{tx.package_name || '-'}</span></div>
                        <div>Önceki: <span className="text-muted-foreground font-medium">{tx.balance_before}</span></div>
                        <div className="text-right">Sonraki: <span className="text-muted-foreground font-medium">{tx.balance_after}</span></div>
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