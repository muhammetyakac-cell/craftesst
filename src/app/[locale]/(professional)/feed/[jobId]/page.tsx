'use client'

import { use, useState, useEffect, useCallback } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Wrench, MapPin, Clock, Lock, Unlock, ArrowLeft, Phone, Mail, User, AlertTriangle, FileText, Upload, Trash2, Image as ImageIcon } from 'lucide-react'
import { createClient } from '@/lib/supabase/client'
import { spendTokenToUnlock, submitOrUpdateProposal } from '@/app/actions/tokens'
import { WithdrawProposalButton } from '@/components/shared/WithdrawProposalButton'
import { getOrCreateChatRoom } from '@/app/actions/chat'
import { compressImage } from '@/lib/image-compress'
import Image from 'next/image'
import { ChatBox } from '@/components/chat/ChatBox'
import { uploadSecureImage } from '@/app/actions/upload'

export default function FeedDetailPage({
  params,
}: {
  params: Promise<{ locale: string; jobId: string }>
}) {
  const { locale, jobId } = use(params)
  const router = useRouter()
  const supabase = createClient()

  const [job, setJob] = useState<any>(null)
  const [professional, setProfessional] = useState<any>(null)
  const [contactInfo, setContactInfo] = useState<any>(null)
  const [isUnlocked, setIsUnlocked] = useState(false)
  const [loading, setLoading] = useState(true)
  const [unlocking, setUnlocking] = useState(false)
  const [error, setError] = useState<string | null>(null)

  // Proposal form state
  const [proposalMsg, setProposalMsg] = useState('')
  const [proposalPrice, setProposalPrice] = useState('')
  const [proposalDays, setProposalDays] = useState('')
  const [proposalLoading, setProposalLoading] = useState(false)
  const [proposalSuccess, setProposalSuccess] = useState(false)
  const [attachments, setAttachments] = useState<string[]>([])
  const [uploading, setUploading] = useState(false)
  const [proposalStatus, setProposalStatus] = useState<string | null>(null)
  const [proposalDbId, setProposalDbId] = useState<number | null>(null)
  
  // Chat Room
  const [chatRoomId, setChatRoomId] = useState<string | null>(null)

  const fetchData = useCallback(async () => {
    setLoading(true)
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) {
      router.push(`/${locale}/login`)
      return
    }

    // İş detayını çek
    const { data: jobData } = await supabase
      .from('job_requests')
      .select('*, service_categories(slug, name_en, token_cost)')
      .eq('id', jobId)
      .single()

    setJob(jobData)

    // Professional bilgisini çek
    const { data: proData } = await supabase
      .from('professionals')
      .select('id, token_balance, is_active, user_id')
      .eq('user_id', user.id)
      .single()

    setProfessional(proData)

    // Daha önce açılmış mı kontrol et
    if (proData) {
      const { data: proposal } = await supabase
        .from('proposals')
        .select('*')
        .eq('job_request_id', jobId)
        .eq('professional_id', proData.id)
        .single()

      if (proposal?.contact_unlocked) {
        setIsUnlocked(true)
        setProposalMsg(proposal.message || '')
        setProposalPrice(proposal.estimated_price?.toString() || '')
        setProposalDays(proposal.estimated_days?.toString() || '')
        setAttachments(proposal.attachments || [])
        setProposalStatus(proposal.status)
        setProposalDbId(proposal.id)
        
        // İş kabul edildiyse sohbet odasını başlat
        if (proposal.status === 'ACCEPTED' && jobData) {
          const res = await getOrCreateChatRoom(jobId, jobData.user_id, proData.id)
          if (res.success && res.room) {
            setChatRoomId(res.room.id)
          }
        }

        // İletişim bilgilerini çek
        if (jobData) {
          const { data: profile } = await supabase
            .from('profiles')
            .select('email, full_name, phone')
            .eq('id', jobData.user_id)
            .single()
          setContactInfo(profile)
        }
      }
    }

    setLoading(false)
  }, [jobId, locale, router, supabase])

  useEffect(() => {
    fetchData()
  }, [fetchData])

  const handleUnlock = async () => {
    setUnlocking(true)
    setError(null)

    const result = await spendTokenToUnlock(jobId)

    if (result.error) {
      const errorMessages: Record<string, string> = {
        'PROFESSIONAL_NOT_ACTIVE': 'Profiliniz henüz onaylanmadı. Admin onayı bekleniyor.',
        'JOB_NOT_AVAILABLE': 'Bu talep artık müsait değil.',
        'INSUFFICIENT_TOKENS': 'Yeterli tokenınız yok. Cüzdanınızdan token satın alın.',
      }
      setError(errorMessages[result.error] || result.error)
      setUnlocking(false)
      return
    }

    if (result.success || result.alreadyUnlocked) {
      setIsUnlocked(true)
      // İletişim bilgilerini yeniden çek
      if (job) {
        const { data: profile } = await supabase
          .from('profiles')
          .select('email, full_name, phone')
          .eq('id', job.user_id)
          .single()
        setContactInfo(profile)
      }
      // Bakiyeyi güncelle
      const { data: { user } } = await supabase.auth.getUser()
      if (user) {
        const { data: proData } = await supabase
          .from('professionals')
          .select('id, token_balance, is_active, user_id')
          .eq('user_id', user.id)
          .single()
        setProfessional(proData)
      }
    }

    setUnlocking(false)
  }

  // Handle attachment upload
  const handleAttachmentUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files
    if (!files || files.length === 0) return

    setUploading(true)
    setError(null)

    const { data: { user } } = await supabase.auth.getUser()
    if (!user) {
      setError("Dosya yüklemek için giriş yapmalısınız.")
      setUploading(false)
      return
    }

    try {
      const urls: string[] = []
      for (let i = 0; i < files.length; i++) {
        const file = files[i]
        const compressedFile = await compressImage(file)
        const formData = new FormData()
        formData.append('file', compressedFile as Blob)
        formData.append('bucket', 'proposal-attachments')
        
        const { url, error: uploadError } = await uploadSecureImage(formData)

        if (uploadError || !url) throw new Error(uploadError || 'Upload failed')

        urls.push(url)
      }

      setAttachments(prev => [...prev, ...urls])
    } catch (err: any) {
      setError("Dosya yüklenirken hata: " + err.message)
    } finally {
      setUploading(false)
    }
  }

  const handleDeleteAttachment = (urlToDelete: string) => {
    setAttachments(prev => prev.filter(url => url !== urlToDelete))
  }

  const handleSendProposal = async (e: React.FormEvent) => {
    e.preventDefault()
    setProposalLoading(true)
    setProposalSuccess(false)
    setError(null)

    const priceNum = parseFloat(proposalPrice)
    const daysNum = parseInt(proposalDays)

    if (isNaN(priceNum) || priceNum <= 0) {
      setError('Lütfen geçerli bir fiyat girin.')
      setProposalLoading(false)
      return
    }

    if (isNaN(daysNum) || daysNum <= 0) {
      setError('Lütfen geçerli bir süre girin.')
      setProposalLoading(false)
      return
    }

    const res = await submitOrUpdateProposal({
      jobRequestId: jobId,
      message: proposalMsg,
      estimatedPrice: priceNum,
      estimatedDays: daysNum,
      attachments,
    })

    if (res.error) {
      setError(res.error)
    } else {
      setProposalSuccess(true)
    }
    setProposalLoading(false)
  }

  const urgencyLabels: Record<string, string> = {
    'NORMAL': '🕐 Normal',
    'URGENT': '⚡ Acil',
    'EMERGENCY': '🚨 Çok Acil',
  }
  const urgencyColors: Record<string, string> = {
    'NORMAL': 'bg-gray-100 text-gray-600',
    'URGENT': 'bg-orange-100 text-orange-700',
    'EMERGENCY': 'bg-red-100 text-red-700',
  }
  const budgetLabels: Record<string, string> = {
    'UNDER_100': '€100 altı',
    'EUR_100_300': '€100 – €300',
    'EUR_300_500': '€300 – €500',
    'EUR_500_1000': '€500 – €1.000',
    'OVER_1000': '€1.000 üstü',
    'UNKNOWN': 'Belirtilmemiş',
  }

  if (loading) {
    return (
      <div className="flex-1 flex items-center justify-center bg-gray-50">
        <div className="animate-pulse text-muted-foreground">Yükleniyor...</div>
      </div>
    )
  }

  if (!job) {
    return (
      <div className="flex-1 flex items-center justify-center bg-gray-50">
        <p className="text-gray-500">İş talebi bulunamadı.</p>
      </div>
    )
  }

  const tokenCost = job.service_categories?.token_cost || 1

  return (
    <div className="flex-1 bg-gray-50">

      <div className="max-w-2xl mx-auto px-6 py-8">
        <Link href={`/${locale}/feed`} className="inline-flex items-center text-sm text-gray-500 hover:text-gray-700 mb-6">
          <ArrowLeft className="mr-1.5 h-4 w-4" /> Talep Akışına Dön
        </Link>

        {/* İş Detayı */}
        <Card className="shadow-xl border-0 overflow-hidden">
          {/* Header */}
          <div className={`px-6 py-4 ${isUnlocked ? 'bg-gradient-to-r from-green-500 to-emerald-500' : 'bg-gradient-to-r from-blue-600 to-cyan-500'} text-white`}>
            <div className="flex items-center gap-2 mb-1">
              {isUnlocked ? <Unlock className="h-5 w-5" /> : <Lock className="h-5 w-5" />}
              <span className="text-sm font-medium opacity-90">
                {isUnlocked ? 'İletişim bilgileri açıldı' : 'İletişim bilgileri kilitli'}
              </span>
            </div>
            <h1 className="text-xl font-bold">{job.title}</h1>
          </div>

          <CardContent className="pt-6 space-y-6">
            {/* Meta bilgiler */}
            <div className="flex flex-wrap gap-3">
              <Badge className={urgencyColors[job.urgency]} variant="secondary">
                {urgencyLabels[job.urgency]}
              </Badge>
              <Badge variant="outline" className="text-gray-600">
                <MapPin className="mr-1 h-3 w-3" /> {job.city} {job.postal_code}
              </Badge>
              <Badge variant="outline" className="text-gray-600">
                <Clock className="mr-1 h-3 w-3" /> {new Date(job.created_at).toLocaleDateString('tr-TR')}
              </Badge>
              <Badge variant="outline" className="text-gray-600">
                💰 {budgetLabels[job.budget] || job.budget}
              </Badge>
            </div>

            {/* Açıklama */}
            <div>
              <h3 className="text-sm font-semibold text-gray-700 mb-2">Açıklama</h3>
              <p className="text-gray-600 leading-relaxed whitespace-pre-wrap">{job.description}</p>
            </div>

            {/* İş Resimleri */}
            {job.photos && job.photos.length > 0 && (
              <div>
                <h3 className="text-sm font-semibold text-gray-700 mb-2">İş Görselleri</h3>
                <div className="flex gap-2 flex-wrap">
                  {job.photos.map((url: string, idx: number) => (
                    <a key={idx} href={url} target="_blank" rel="noreferrer" className="relative h-20 w-20 rounded-xl overflow-hidden border border-gray-200 block hover:scale-[1.02] transition-transform bg-gray-50">
                      <Image src={url} alt="iş resmi" fill className="object-cover" sizes="80px" />
                    </a>
                  ))}
                </div>
              </div>
            )}

            {/* Kategori */}
            <div>
              <h3 className="text-sm font-semibold text-gray-700 mb-2">Kategori</h3>
              <Badge className="bg-blue-50 text-blue-700 border-blue-200">
                {job.service_categories?.name_en}
              </Badge>
            </div>

            {/* İletişim Bilgileri */}
            <div className="border-t pt-6">
              {isUnlocked && contactInfo ? (
                /* AÇIK DURUM */
                <div className="space-y-6">
                  <div className="space-y-4">
                    <h3 className="text-sm font-semibold text-green-700 flex items-center gap-2">
                      <Unlock className="h-4 w-4" /> Müşteri İletişim Bilgileri
                    </h3>
                    <div className="bg-green-50 rounded-xl p-5 space-y-3 border border-green-100">
                      <div className="flex items-center gap-3">
                        <div className="h-10 w-10 rounded-full bg-green-100 flex items-center justify-center">
                          <User className="h-5 w-5 text-green-700" />
                        </div>
                        <div>
                          <p className="font-semibold text-gray-900">{contactInfo.full_name || 'İsim belirtilmemiş'}</p>
                          <p className="text-sm text-gray-500">Müşteri</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-3 text-gray-700">
                        <Mail className="h-4 w-4 text-green-600" />
                        <a href={`mailto:${contactInfo.email}`} className="hover:underline">{contactInfo.email}</a>
                      </div>
                      {contactInfo.phone && (
                        <div className="flex items-center gap-3 text-gray-700">
                          <Phone className="h-4 w-4 text-green-600" />
                          <a href={`tel:${contactInfo.phone}`} className="hover:underline">{contactInfo.phone}</a>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* CHATBOX VEYA TEKLİF FORMU */}
                  {proposalStatus === 'ACCEPTED' && chatRoomId ? (
                    <div className="border-t pt-6 space-y-4">
                      <h3 className="text-sm font-semibold text-green-700 flex items-center gap-2">
                        💬 Canlı Sohbet (İş Kabul Edildi)
                      </h3>
                      <ChatBox 
                        roomId={chatRoomId} 
                        currentUserId={professional?.user_id} 
                        otherPartyName={contactInfo.full_name || 'Müşteri'} 
                      />
                    </div>
                  ) : (
                    <div className="border-t pt-6 space-y-4">
                      <h3 className="text-sm font-semibold text-gray-700">Teklifiniz</h3>
                      {proposalSuccess && (
                      <div className="p-3 text-sm text-green-700 bg-green-50 rounded-lg border border-green-100">
                        Teklifiniz başarıyla kaydedildi!
                      </div>
                    )}
                    {error && (
                      <div className="p-3 text-sm text-red-600 bg-red-50 rounded-lg border border-red-100">
                        {error}
                      </div>
                    )}
                    <form onSubmit={handleSendProposal} className="space-y-4">
                      <div className="space-y-1">
                        <Label htmlFor="proposalMsg" className="text-xs">Detaylı Mesajınız</Label>
                        <Textarea
                          id="proposalMsg"
                          placeholder="Müşteriye yapacağınız işin detaylarını, ne zaman başlayabileceğinizi vb. açıklayın..."
                          value={proposalMsg}
                          onChange={e => setProposalMsg(e.target.value)}
                          required
                          rows={3}
                        />
                      </div>
                      <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-1">
                          <Label htmlFor="proposalPrice" className="text-xs">Fiyat Teklifi (€)</Label>
                          <Input
                            id="proposalPrice"
                            type="number"
                            placeholder="Örn: 150"
                            value={proposalPrice}
                            onChange={e => setProposalPrice(e.target.value)}
                            required
                          />
                        </div>
                        <div className="space-y-1">
                          <Label htmlFor="proposalDays" className="text-xs">Tahmini Süre (Gün)</Label>
                          <Input
                            id="proposalDays"
                            type="number"
                            placeholder="Örn: 2"
                            value={proposalDays}
                            onChange={e => setProposalDays(e.target.value)}
                            required
                          />
                        </div>
                      </div>

                      {/* Teklif Evrak Yükleme */}
                      <div className="space-y-2">
                        <Label className="text-xs font-semibold text-gray-750 flex items-center gap-1">
                          <Upload className="h-3.5 w-3.5" /> Teklif Belgesi / PDF / Referans Resim
                        </Label>
                        <div className="flex flex-wrap gap-2">
                          {attachments.map((url, idx) => {
                            const name = url.split('/').pop() || 'dosya'
                            const isImg = url.match(/\.(jpeg|jpg|gif|png)$/i)
                            return (
                              <div key={idx} className="flex items-center gap-2 bg-gray-50 border border-gray-200 px-3 py-1.5 rounded-lg text-xs font-semibold max-w-xs truncate">
                                {isImg ? <ImageIcon className="h-4 w-4 text-blue-500 shrink-0" /> : <FileText className="h-4 w-4 text-red-500 shrink-0" />}
                                <span className="truncate flex-1 text-gray-600">{name.substring(name.indexOf('_') + 1)}</span>
                                <button
                                  type="button"
                                  onClick={() => handleDeleteAttachment(url)}
                                  className="text-muted-foreground hover:text-red-500 bg-transparent border-0 cursor-pointer"
                                >
                                  <Trash2 className="h-3.5 w-3.5" />
                                </button>
                              </div>
                            )
                          })}
                          {attachments.length < 5 && (
                            <label className={`flex items-center gap-1 px-3 py-1.5 rounded-lg border border-dashed border-gray-200 hover:border-blue-500 cursor-pointer text-xs font-medium text-gray-500 bg-gray-50/50 hover:bg-blue-50/5 ${uploading ? 'opacity-50 pointer-events-none' : ''}`}>
                              <input
                                type="file"
                                accept="image/*,application/pdf"
                                multiple
                                onChange={handleAttachmentUpload}
                                className="hidden"
                                disabled={uploading}
                              />
                              {uploading ? (
                                <div className="animate-spin h-3.5 w-3.5 border-2 border-blue-500 border-t-transparent rounded-full" />
                              ) : (
                                <>
                                  <Upload className="h-3.5 w-3.5" />
                                  <span>Dosya Ekle (PDF, Resim)</span>
                                </>
                              )}
                            </label>
                          )}
                        </div>
                      </div>

                      <div className="flex gap-2">
                        <Button
                          type="submit"
                          className="flex-1 bg-green-600 hover:bg-green-700 text-white font-semibold h-11 rounded-lg"
                          disabled={proposalLoading || uploading}
                        >
                          {proposalLoading ? 'Gönderiliyor...' : 'Teklifi Kaydet'}
                        </Button>
                        {proposalStatus === 'PENDING' && proposalDbId && (
                          <WithdrawProposalButton proposalId={proposalDbId} />
                        )}
                      </div>
                    </form>
                  </div>
                  )}
                </div>
              ) : (
                /* KİLİTLİ DURUM */
                <div className="space-y-4">
                  <h3 className="text-sm font-semibold text-gray-700 flex items-center gap-2">
                    <Lock className="h-4 w-4" /> Müşteri İletişim Bilgileri
                  </h3>
                  <div className="bg-gray-50 rounded-xl p-5 space-y-3 border border-gray-200">
                    <div className="flex items-center gap-3">
                      <div className="h-10 w-10 rounded-full bg-gray-200 flex items-center justify-center">
                        <User className="h-5 w-5 text-muted-foreground" />
                      </div>
                      <div>
                        <p className="font-semibold text-muted-foreground">████████████</p>
                        <p className="text-sm text-muted-foreground">Müşteri</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3 text-muted-foreground">
                      <Mail className="h-4 w-4" />
                      <span>████@████████.com</span>
                    </div>
                    <div className="flex items-center gap-3 text-muted-foreground">
                      <Phone className="h-4 w-4" />
                      <span>+32 ●●● ●●● ●●●</span>
                    </div>
                  </div>

                  {error && (
                    <div className="p-3 text-sm text-red-600 bg-red-50 rounded-lg border border-red-100 flex items-start gap-2">
                      <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5" />
                      {error}
                    </div>
                  )}

                  <Button
                    className="w-full h-12 bg-blue-600 hover:bg-blue-700 rounded-xl text-base font-semibold shadow-lg shadow-blue-600/25"
                    disabled={unlocking || !professional?.is_active}
                    onClick={handleUnlock}
                  >
                    {unlocking ? 'Açılıyor...' : (
                      <>
                        <Lock className="mr-2 h-4 w-4" />
                        {tokenCost} Token Harcayarak Teklif Ver
                      </>
                    )}
                  </Button>

                  <p className="text-xs text-muted-foreground text-center">
                    Kalan bakiyeniz: {professional?.token_balance || 0} token
                    {professional && professional.token_balance < tokenCost && (
                      <> · <Link href={`/${locale}/wallet`} className="text-blue-600 hover:underline">Token satın alın</Link></>
                    )}
                  </p>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}