'use client'

import { use, useState, useEffect, useCallback } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Textarea } from "@/components/ui/textarea"
import { Label } from "@/components/ui/label"
import { EmptyState } from '@/components/ui/empty-state'
import { Wrench, ArrowLeft, MapPin, Clock, Users, Mail, Phone, CheckCircle, XCircle, Star, AlertTriangle } from 'lucide-react'
import { createClient } from '@/lib/supabase/client'
import { acceptProposal, rejectProposal } from '@/app/actions/proposals'
import { completeJobAndLeaveReview } from '@/app/actions/reviews'
import { getOrCreateChatRoom } from '@/app/actions/chat'
import { ChatBox } from '@/components/chat/ChatBox'
import { useTranslation } from '@/components/providers/I18nProvider'

export default function JobDetailPage({
  params,
}: {
  params: Promise<{ locale: string; id: string }>
}) {
  const { locale, id } = use(params)
  const router = useRouter()
  const supabase = createClient()
  const { t } = useTranslation()

  const [job, setJob] = useState<any>(null)
  const [proposals, setProposals] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [actionLoading, setActionLoading] = useState<number | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [chatRoomId, setChatRoomId] = useState<string | null>(null)

  // Review states
  const [showReviewForm, setShowReviewForm] = useState(false)
  const [rating, setRating] = useState(5)
  const [comment, setComment] = useState('')
  const [reviewLoading, setReviewLoading] = useState(false)
  const [reviewSuccess, setReviewSuccess] = useState(false)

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
      .eq('id', id)
      .eq('user_id', user.id)
      .single()

    if (!jobData) {
      router.push(`/${locale}/jobs`)
      return
    }
    setJob(jobData)

    // Bu iş için gelen teklifleri çek
    const { data: proposalsData } = await supabase
      .from('proposals')
      .select('*, professionals(id, display_name, city, phone, avg_rating, total_reviews, profiles(email))')
      .eq('job_request_id', id)
      .order('created_at', { ascending: false })

    if (proposalsData) {
      setProposals(proposalsData)
      
      const accepted = proposalsData.find(p => p.status === 'ACCEPTED')
      if (accepted) {
        // İş kabul edildiyse sohbet odasını bul veya oluştur
        const res = await getOrCreateChatRoom(id, user.id, accepted.professional_id)
        if (res.success && res.room) {
          setChatRoomId(res.room.id)
        }
      }
    }

    setLoading(false)
  }, [id, locale, router, supabase])

  useEffect(() => {
    fetchData()
  }, [fetchData])

  const handleAccept = async (proposalId: number) => {
    setActionLoading(proposalId)
    setError(null)

    const res = await acceptProposal(proposalId, id)

    if (res.error) {
      setError(res.error)
    } else {
      await fetchData()
    }
    setActionLoading(null)
  }

  const handleReject = async (proposalId: number) => {
    setActionLoading(proposalId)
    setError(null)

    const res = await rejectProposal(proposalId, id)

    if (res.error) {
      setError(res.error)
    } else {
      await fetchData()
    }
    setActionLoading(null)
  }

  const handleCompleteJob = async (e: React.FormEvent, proId: string) => {
    e.preventDefault()
    setReviewLoading(true)
    setError(null)

    const res = await completeJobAndLeaveReview({
      jobId: id,
      professionalId: proId,
      rating,
      comment,
    })

    if (res.error) {
      setError(res.error)
    } else {
      setReviewSuccess(true)
      setShowReviewForm(false)
      await fetchData()
    }
    setReviewLoading(false)
  }

  const statusColors: Record<string, string> = {
    'OPEN': 'bg-green-100 text-green-700',
    'IN_PROGRESS': 'bg-blue-100 text-blue-700',
    'COMPLETED': 'bg-gray-100 text-gray-600',
    'EXPIRED': 'bg-yellow-100 text-yellow-700',
    'CANCELLED': 'bg-red-100 text-red-700',
  }
  const urgencyLabels: Record<string, string> = {
    'NORMAL': '🕐 Normal',
    'URGENT': '⚡ Acil',
    'EMERGENCY': '🚨 Çok Acil',
  }
  const budgetLabels: Record<string, string> = {
    'UNDER_100': '€100 altı',
    'EUR_100_300': '€100–€300',
    'EUR_300_500': '€300–€500',
    'EUR_500_1000': '€500–€1.000',
    'OVER_1000': '€1.000 üstü',
    'UNKNOWN': 'Belirtilmemiş',
  }

  const proposalStatusColors: Record<string, string> = {
    'PENDING': 'bg-yellow-50 text-yellow-700 border-yellow-200',
    'ACCEPTED': 'bg-green-50 text-green-700 border-green-200',
    'REJECTED': 'bg-red-50 text-red-700 border-red-200',
    'WITHDRAWN': 'bg-gray-50 text-gray-500 border-gray-200',
  }

  if (loading) {
    return (
      <div className="flex-1 flex items-center justify-center bg-gray-50 dark:bg-slate-900 min-h-screen">
        <div className="animate-pulse text-muted-foreground dark:text-gray-500">Yükleniyor...</div>
      </div>
    )
  }

  if (!job) return null

  const acceptedProposal = proposals.find(p => p.status === 'ACCEPTED')

  return (
    <div className="flex-1 bg-gray-50 dark:bg-slate-900 min-h-screen pb-12">


      <div className="max-w-3xl mx-auto px-6 py-8">
        <Link href={`/${locale}/jobs`} className="inline-flex items-center text-sm text-gray-500 dark:text-muted-foreground hover:text-gray-700 dark:hover:text-muted-foreground mb-6">
          <ArrowLeft className="mr-1.5 h-4 w-4" /> Taleplerime Dön
        </Link>

        {error && (
          <div className="p-3 text-sm text-red-600 bg-red-50 rounded-lg border border-red-100 mb-4 flex items-center gap-2">
            <AlertTriangle className="h-4 w-4 shrink-0" />
            {error}
          </div>
        )}

        {reviewSuccess && (
          <div className="p-4 text-sm text-green-700 bg-green-50 rounded-xl border border-green-200 mb-4 flex items-center gap-2 font-semibold">
            <CheckCircle className="h-5 w-5 shrink-0" />
            İş başarıyla tamamlandı ve değerlendirmeniz iletildi. Teşekkür ederiz!
          </div>
        )}

        {/* İlan Bilgisi Kartı */}
        <Card className="shadow-sm border-0 overflow-hidden mb-6 bg-white dark:bg-slate-950">
          <div className="px-6 py-4 bg-gradient-to-r from-blue-600 to-cyan-500 text-white">
            <div className="flex items-center justify-between">
              <h1 className="text-xl font-bold">{job.title}</h1>
              <Badge className={`${statusColors[job.status]} border-0 font-semibold px-3 py-1 text-xs dark:bg-slate-800 dark:text-muted-foreground`}>
                {job.status === 'OPEN' ? 'Açık' : job.status === 'IN_PROGRESS' ? 'Devam Ediyor' : job.status === 'COMPLETED' ? 'Tamamlandı' : 'İptal Edildi'}
              </Badge>
            </div>
          </div>
          <CardContent className="pt-6 space-y-4">
            <div className="flex flex-wrap gap-3">
              <Badge variant="outline" className="text-gray-600 dark:text-muted-foreground border-gray-200 dark:border-slate-700"><MapPin className="mr-1 h-3 w-3" /> {job.city} {job.postal_code}</Badge>
              <Badge variant="outline" className="text-gray-600 dark:text-muted-foreground border-gray-200 dark:border-slate-700"><Clock className="mr-1 h-3 w-3" /> {new Date(job.created_at).toLocaleDateString('tr-TR')}</Badge>
              <Badge variant="outline" className="text-gray-600 dark:text-muted-foreground border-gray-200 dark:border-slate-700">{urgencyLabels[job.urgency]}</Badge>
              <Badge variant="outline" className="text-gray-600 dark:text-muted-foreground border-gray-200 dark:border-slate-700">💰 {budgetLabels[job.budget]}</Badge>
            </div>
            <div>
              <h3 className="text-sm font-semibold text-gray-700 dark:text-muted-foreground mb-2">Açıklama</h3>
              <p className="text-gray-600 dark:text-muted-foreground leading-relaxed whitespace-pre-wrap">{job.description}</p>
            </div>
            <div>
              <h3 className="text-sm font-semibold text-gray-700 dark:text-muted-foreground mb-2">Kategori</h3>
              <Badge className="bg-blue-50 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400 border-blue-200 dark:border-blue-900">{job.service_categories?.name_en}</Badge>
            </div>
          </CardContent>
        </Card>

        {/* SOHBET KUTUSU (Eğer teklif kabul edildiyse) */}
        {(job.status === 'IN_PROGRESS' || job.status === 'COMPLETED') && acceptedProposal && chatRoomId && (
          <div className="mb-6">
            <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-3 flex items-center gap-2">
              💬 {acceptedProposal.professionals?.display_name} ile Canlı Sohbet
            </h3>
            <ChatBox 
              roomId={chatRoomId} 
              currentUserId={job.user_id} 
              otherPartyName={acceptedProposal.professionals?.display_name || 'Usta'} 
            />
          </div>
        )}

        {/* İŞ DEVAM EDİYORSA: TAMAMLAMA & DEĞERLENDİRME ALANI */}
        {job.status === 'IN_PROGRESS' && acceptedProposal && (
          <Card className="border-0 shadow-md bg-blue-50/50 dark:bg-slate-900/50 mb-8 border-l-4 border-blue-500">
            <CardContent className="p-6 space-y-4">
              <div>
                <h3 className="font-bold text-blue-900 dark:text-blue-400 text-base">İş Yapım Aşamasında 🛠️</h3>
                <p className="text-sm text-blue-700 dark:text-blue-300 mt-1">
                  Bu iş için <strong>{acceptedProposal.professionals?.display_name}</strong> usta ile anlaştınız.
                  İş tamamlandığında usta hakkında değerlendirme yapabilir ve ilanı kapatabilirsiniz.
                </p>
              </div>

              {!showReviewForm ? (
                <Button 
                  className="bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-lg"
                  onClick={() => setShowReviewForm(true)}
                >
                  <CheckCircle className="mr-1.5 h-4 w-4" /> İşi Tamamlandı Olarak İşaretle
                </Button>
              ) : (
                <form onSubmit={(e) => handleCompleteJob(e, acceptedProposal.professional_id)} className="space-y-4 bg-white dark:bg-slate-950 p-5 rounded-xl border border-blue-100 dark:border-slate-800 shadow-inner">
                  <h4 className="font-bold text-gray-900 dark:text-white text-sm">Ustayı Değerlendirin</h4>
                  
                  {/* Yıldızlar */}
                  <div className="space-y-1">
                    <Label className="text-xs text-gray-500">Puanınız</Label>
                    <div className="flex gap-1">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <button
                          key={star}
                          type="button"
                          onClick={() => setRating(star)}
                          className="hover:scale-110 transition-transform"
                        >
                          <Star 
                            className={`h-7 w-7 ${star <= rating ? 'fill-amber-400 text-amber-400' : 'text-muted-foreground'}`} 
                          />
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Yorum */}
                  <div className="space-y-1">
                    <Label htmlFor="reviewComment" className="text-xs text-gray-500">Yorumunuz</Label>
                    <Textarea 
                      id="reviewComment"
                      placeholder="Ustanın işçiliği, iletişimi ve zamanlaması hakkında görüşlerinizi yazın..."
                      value={comment}
                      onChange={e => setComment(e.target.value)}
                      required
                      rows={3}
                    />
                  </div>

                  <div className="flex gap-3">
                    <Button 
                      type="submit" 
                      className="bg-green-600 hover:bg-green-700 text-white font-semibold"
                      disabled={reviewLoading}
                    >
                      {reviewLoading ? 'Tamamlanıyor...' : 'İşi Tamamla & Puanı Gönder'}
                    </Button>
                    <Button 
                      type="button" 
                      variant="ghost"
                      onClick={() => setShowReviewForm(false)}
                      disabled={reviewLoading}
                    >
                      Vazgeç
                    </Button>
                  </div>
                </form>
              )}
            </CardContent>
          </Card>
        )}

        {/* Gelen Teklifler */}
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
          <Users className="h-5 w-5 text-blue-600" /> Gelen Teklifler ({proposals?.length || 0})
        </h2>
        {(!proposals || proposals.length === 0) ? (
          <div className="py-4">
            <EmptyState
              imageSrc="/images/empty_proposals.png"
              title={t('empty.jobProposals.title')}
              description={t('empty.jobProposals.desc')}
            />
          </div>
        ) : (
          <div className="space-y-4">
            {proposals.map((p: any) => {
              const pro = p.professionals
              const proEmail = pro?.profiles?.email
              const isAccepted = p.status === 'ACCEPTED'
              
              return (
                <Card key={p.id} className={`border-gray-100 dark:border-slate-800 bg-white dark:bg-slate-950 hover:shadow-md transition-shadow relative overflow-hidden ${isAccepted ? 'ring-2 ring-green-500 bg-green-50/10 dark:bg-green-900/10' : ''}`}>
                  {isAccepted && (
                    <div className="absolute top-0 right-0 bg-green-500 text-white text-xs font-bold px-3 py-1 rounded-bl-lg">
                      Anlaşıldı
                    </div>
                  )}
                  <CardContent className="py-5 space-y-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <Link href={`/${locale}/profile/${pro?.id}`} className="hover:underline hover:text-blue-600 transition-colors">
                          <h3 className="font-bold text-gray-900 dark:text-white text-base">{pro?.display_name}</h3>
                        </Link>
                        <p className="text-xs text-muted-foreground dark:text-gray-500 mt-0.5">
                          📍 {pro?.city}
                          {pro?.avg_rating ? ` · ⭐ ${pro.avg_rating.toFixed(1)} (${pro.total_reviews} yorum)` : ' · ⭐ Puan yok'}
                        </p>
                      </div>
                      <Badge className={`${proposalStatusColors[p.status]} border px-2.5 py-0.5 text-xs dark:bg-slate-800 dark:text-muted-foreground dark:border-slate-700`}>
                        {p.status === 'PENDING' ? 'Bekliyor' : p.status === 'ACCEPTED' ? 'Kabul Edildi' : p.status === 'REJECTED' ? 'Reddedildi' : 'Çekildi'}
                      </Badge>
                    </div>

                    {/* Fiyat ve Süre */}
                    <div className="flex gap-4 text-sm font-semibold">
                      {p.estimated_price && (
                        <div className="bg-blue-50 dark:bg-blue-900/30 text-blue-700 dark:text-blue-400 px-3 py-1 rounded-lg border border-blue-100 dark:border-blue-900">
                          Fiyat Teklifi: €{p.estimated_price}
                        </div>
                      )}
                      {p.estimated_days && (
                        <div className="bg-gray-100 dark:bg-slate-800 text-gray-700 dark:text-muted-foreground px-3 py-1 rounded-lg border border-gray-200 dark:border-slate-700">
                          Süre: {p.estimated_days} Gün
                        </div>
                      )}
                    </div>

                    {/* Mesaj */}
                    {p.message && (
                      <div className="bg-gray-50 dark:bg-slate-900 border border-gray-100 dark:border-slate-800 p-3 rounded-lg text-sm text-gray-600 dark:text-muted-foreground leading-relaxed">
                        {p.message}
                      </div>
                    )}

                    {/* Teklif Ekleri */}
                    {p.attachments && p.attachments.length > 0 && (
                      <div className="space-y-1.5">
                        <span className="text-[10px] text-muted-foreground font-bold uppercase tracking-wider block">Teklif Belgeleri / Ekler:</span>
                        <div className="flex flex-wrap gap-2">
                          {p.attachments.map((url: string, idx: number) => {
                            const name = url.split('/').pop() || 'dosya'
                            const isImg = url.match(/\.(jpeg|jpg|gif|png)$/i)
                            return (
                              <a
                                key={idx}
                                href={url}
                                target="_blank"
                                rel="noreferrer"
                                className="flex items-center gap-1.5 bg-blue-50 hover:bg-blue-100 border border-blue-100 text-blue-700 px-3 py-1.5 rounded-lg text-xs font-semibold hover:underline"
                              >
                                {isImg ? '🖼️' : '📄'} {name.substring(name.indexOf('_') + 1)}
                              </a>
                            )
                          })}
                        </div>
                      </div>
                    )}

                    {/* Kabul edildikten sonra usta iletişim bilgileri açılır */}
                    {isAccepted && pro && (
                      <div className="bg-green-50 rounded-xl p-4 border border-green-200 text-sm space-y-2">
                        <div className="font-semibold text-green-800">Usta İletişim Bilgileri:</div>
                        <div className="flex flex-wrap gap-x-6 gap-y-2 text-gray-700">
                          {pro.phone && (
                            <div className="flex items-center gap-1.5">
                              <Phone className="h-4 w-4 text-green-600" />
                              <a href={`tel:${pro.phone}`} className="hover:underline font-medium">{pro.phone}</a>
                            </div>
                          )}
                          {proEmail && (
                            <div className="flex items-center gap-1.5">
                              <Mail className="h-4 w-4 text-green-600" />
                              <a href={`mailto:${proEmail}`} className="hover:underline font-medium">{proEmail}</a>
                            </div>
                          )}
                        </div>
                      </div>
                    )}

                    {/* Aksiyon butonları */}
                    {job.status === 'OPEN' && p.status === 'PENDING' && (
                      <div className="flex gap-3 justify-end pt-2">
                        <Button
                          size="sm"
                          variant="outline"
                          className="text-red-600 border-red-200 hover:bg-red-50"
                          disabled={actionLoading !== null}
                          onClick={() => handleReject(p.id)}
                        >
                          <XCircle className="mr-1.5 h-4 w-4" /> Reddet
                        </Button>
                        <Button
                          size="sm"
                          className="bg-green-600 hover:bg-green-700 text-white"
                          disabled={actionLoading !== null}
                          onClick={() => handleAccept(p.id)}
                        >
                          <CheckCircle className="mr-1.5 h-4 w-4" /> Kabul Et (Anlaş)
                        </Button>
                      </div>
                    )}
                  </CardContent>
                </Card>
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}