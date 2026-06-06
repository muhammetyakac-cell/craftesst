'use client'

import { use, useState, useEffect } from 'react'
import { Card, CardContent } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { 
  MessageSquare, 
  Search, 
  Trash2, 
  Star, 
  AlertTriangle,
  Calendar,
  Wrench,
  User
} from 'lucide-react'
import { createClient } from '@/lib/supabase/client'
import { deleteReview } from '@/app/actions/admin/reviews'

export default function ReviewsModerationPage({
  params,
}: {
  params: Promise<{ locale: string }>
}) {
  const { locale } = use(params)
  const supabase = createClient()

  const [loading, setLoading] = useState(true)
  const [reviews, setReviews] = useState<any[]>([])
  const [search, setSearch] = useState('')
  const [ratingFilter, setRatingFilter] = useState<string>('all')
  const [actionLoading, setActionLoading] = useState<number | null>(null)

  const loadData = async () => {
    setLoading(true)
    const { data } = await supabase
      .from('reviews')
      .select('*, profiles:reviewer_id(email, full_name), professionals(display_name), job_requests(title)')
      .order('created_at', { ascending: false })

    if (data) {
      setReviews(data)
    }
    setLoading(false)
  }

  useEffect(() => {
    loadData()
  }, [supabase])

  const handleDeleteReview = async (reviewId: number) => {
    if (!confirm("Bu müşteri yorumunu moderasyon gereği silmek istediğinize emin misiniz? Ustanın genel yıldız ortalaması otomatik olarak yeniden hesaplanacaktır!")) return

    setActionLoading(reviewId)
    const res = await deleteReview(reviewId)
    if (res.success) {
      alert("Yorum başarıyla silindi ve usta istatistikleri güncellendi.")
      loadData()
    } else {
      alert("Hata: " + res.error)
    }
    setActionLoading(null)
  }

  // Filter reviews
  const filteredReviews = reviews.filter((rev) => {
    const matchesSearch = 
      rev.comment?.toLowerCase().includes(search.toLowerCase()) ||
      rev.professionals?.display_name?.toLowerCase().includes(search.toLowerCase()) ||
      rev.profiles?.full_name?.toLowerCase().includes(search.toLowerCase()) ||
      rev.profiles?.email?.toLowerCase().includes(search.toLowerCase()) ||
      rev.job_requests?.title?.toLowerCase().includes(search.toLowerCase()) ||
      false

    if (ratingFilter !== 'all') {
      return matchesSearch && rev.rating === parseInt(ratingFilter)
    }
    return matchesSearch
  })

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[300px]">
        <div className="animate-spin h-8 w-8 border-4 border-cyan-500 border-t-transparent rounded-full mb-3" />
        <p className="text-muted-foreground text-sm">Yorumlar yükleniyor...</p>
      </div>
    )
  }

  return (
    <div className="space-y-8">
      {/* Title */}
      <div>
        <h1 className="text-3xl font-extrabold text-white tracking-tight flex items-center gap-2">
          <span>Yorum Moderasyonu</span>
          <MessageSquare className="h-6 w-6 text-cyan-500" />
        </h1>
        <p className="text-muted-foreground text-sm mt-1">Platform genelinde ustalar hakkında müşterilerce yapılan tüm yorumları denetleyin. Hakaret veya hile içeren spam yorumları kaldırın.</p>
      </div>

      {/* Filter and Search Panel */}
      <Card className="border border-white/5 bg-gray-900 shadow-xl">
        <CardContent className="p-6 flex flex-col xl:flex-row gap-4 items-center justify-between">
          {/* Search */}
          <div className="relative w-full xl:w-96">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-500 h-4.5 w-4.5" />
            <Input
              type="text"
              placeholder="Usta, müşteri, iş veya yorum içeriği ara..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-10 h-11 bg-gray-950 border-white/10 text-white rounded-xl placeholder:text-gray-600 focus-visible:ring-cyan-500/30 text-sm"
            />
          </div>

          {/* Filter Rating Tabs */}
          <div className="flex bg-gray-950 p-1 rounded-xl border border-white/5 w-full xl:w-auto overflow-x-auto">
            {[
              { id: 'all', label: 'Tümü' },
              { id: '1', label: '⭐ 1 Yıldız' },
              { id: '2', label: '⭐ 2 Yıldız' },
              { id: '3', label: '⭐ 3 Yıldız' },
              { id: '4', label: '⭐ 4 Yıldız' },
              { id: '5', label: '⭐ 5 Yıldız' },
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setRatingFilter(tab.id)}
                className={`
                  px-4 py-2 rounded-lg text-xs font-bold tracking-wide transition-all border-0 cursor-pointer whitespace-nowrap
                  ${ratingFilter === tab.id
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

      {/* Reviews Moderation List */}
      <div className="grid gap-4">
        {filteredReviews.length === 0 ? (
          <Card className="border border-dashed border-white/10 bg-gray-950 py-12 text-center text-gray-500">
            Aradığınız kriterlere uygun usta yorumu bulunamadı.
          </Card>
        ) : (
          filteredReviews.map((rev) => (
            <Card key={rev.id} className="border border-white/5 bg-gray-900 shadow-lg hover:border-white/10 transition-colors">
              <CardContent className="p-6 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
                
                {/* Details Section */}
                <div className="space-y-3 flex-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-3">
                    <Badge className="bg-cyan-500/10 text-cyan-400 border-cyan-500/20 font-extrabold text-[10px] flex items-center gap-1">
                      🛠️ Usta: {rev.professionals?.display_name || 'Usta Silinmiş'}
                    </Badge>
                    <div className="flex items-center gap-0.5 text-amber-500">
                      {[...Array(5)].map((_, i) => (
                        <Star 
                          key={i} 
                          className={`h-4.5 w-4.5 ${i < rev.rating ? 'fill-amber-500 text-amber-500' : 'text-gray-700'}`} 
                        />
                      ))}
                    </div>
                    {rev.rating <= 2 && (
                      <Badge className="bg-red-500/10 text-red-400 border-red-500/20 font-bold text-[10px] flex items-center gap-0.5 animate-pulse">
                        <AlertTriangle className="h-3 w-3" /> Kritik Düşük Puan
                      </Badge>
                    )}
                  </div>

                  <p className="text-white text-sm bg-gray-950/40 p-4 rounded-xl border border-white/[0.02] italic leading-relaxed">
                    "{rev.comment || 'Yorum yazılmamış, sadece puan verilmiş.'}"
                  </p>

                  <div className="flex flex-wrap gap-x-5 gap-y-1.5 text-xs text-muted-foreground font-medium">
                    <span className="flex items-center gap-1">
                      <User className="h-3.5 w-3.5 text-gray-500" /> 
                      Müşteri: {rev.profiles?.full_name || 'Müşteri Silinmiş'} ({rev.profiles?.email})
                    </span>
                    <span className="flex items-center gap-1">
                      <Wrench className="h-3.5 w-3.5 text-gray-500" />
                      İş İlanı: <span className="text-white font-bold">{rev.job_requests?.title || 'İlan Silinmiş'}</span>
                    </span>
                    <span className="flex items-center gap-1">
                      <Calendar className="h-3.5 w-3.5 text-gray-500" /> 
                      Yazılma Tarihi: {new Date(rev.created_at).toLocaleString('tr-TR')}
                    </span>
                  </div>
                </div>

                {/* Action Section */}
                <div className="shrink-0 w-full lg:w-auto border-t lg:border-t-0 pt-4 lg:pt-0 border-white/5 flex justify-end">
                  <Button
                    size="sm"
                    variant="outline"
                    className="h-10 text-red-500 border-red-500/25 hover:bg-red-500/5 hover:text-white rounded-xl font-bold flex items-center gap-1 px-4"
                    onClick={() => handleDeleteReview(rev.id)}
                    disabled={actionLoading === rev.id}
                  >
                    <Trash2 className="h-4 w-4" />
                    <span>Yorumu Kaldır (Sil)</span>
                  </Button>
                </div>

              </CardContent>
            </Card>
          ))
        )}
      </div>
    </div>
  )
}
