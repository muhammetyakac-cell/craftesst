import { createClient } from '@/lib/supabase/server'
import Link from 'next/link'
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Wrench, ArrowLeft, Mail, Phone, User, ExternalLink, MessageSquare, Clock } from 'lucide-react'
import { redirect } from 'next/navigation'

export default async function ProposalsPage({
  params,
}: {
  params: Promise<{ locale: string }>
}) {
  const { locale } = await params
  const supabase = await createClient()

  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect(`/${locale}/login`)

  // Professional profile
  const { data: professional } = await supabase
    .from('professionals')
    .select('id')
    .eq('user_id', user.id)
    .single()

  let proposals: any[] = []

  if (professional) {
    const { data } = await supabase
      .from('proposals')
      .select(`
        *,
        job_requests (
          id,
          title,
          description,
          city,
          postal_code,
          urgency,
          budget,
          created_at,
          profiles (
            id,
            email,
            full_name,
            phone
          )
        )
      `)
      .eq('professional_id', professional.id)
      .order('created_at', { ascending: false })
    
    if (data) proposals = data
  }

  const urgencyColors: Record<string, string> = {
    'NORMAL': 'bg-gray-100 text-gray-600',
    'URGENT': 'bg-orange-100 text-orange-700',
    'EMERGENCY': 'bg-red-100 text-red-700',
  }

  const statusColors: Record<string, string> = {
    'PENDING': 'bg-yellow-100 text-yellow-700',
    'ACCEPTED': 'bg-green-100 text-green-700',
    'REJECTED': 'bg-red-100 text-red-700',
    'WITHDRAWN': 'bg-gray-100 text-gray-500',
  }

  return (
    <div className="flex-1 bg-gray-50 min-h-screen">


      <div className="max-w-4xl mx-auto px-6 py-8">
        <Link href={`/${locale}/feed`} className="inline-flex items-center text-sm text-gray-500 hover:text-gray-700 mb-6">
          <ArrowLeft className="mr-1.5 h-4 w-4" /> İş Akışına Dön
        </Link>

        <div className="mb-8">
          <h1 className="text-2xl font-bold text-gray-900">Tekliflerim & Açılan İşler</h1>
          <p className="text-gray-500 mt-1">İletişim bilgilerini açtığınız ve teklif verdiğiniz ilanlar.</p>
        </div>

        {proposals.length === 0 ? (
          <Card className="border-dashed border-2 border-gray-200">
            <CardContent className="flex flex-col items-center justify-center py-16 text-center">
              <div className="h-16 w-16 rounded-full bg-blue-50 flex items-center justify-center mb-4">
                <MessageSquare className="h-8 w-8 text-blue-400" />
              </div>
              <h3 className="text-lg font-semibold text-gray-700 mb-2">Henüz teklifiniz yok</h3>
              <p className="text-gray-400 mb-6 max-w-sm">İş akışındaki ilanların detaylarını açarak müşterilere ilk teklifinizi gönderin.</p>
              <Link href={`/${locale}/feed`}>
                <Button className="bg-blue-600 hover:bg-blue-700 rounded-full">
                  İş Akışını İncele
                </Button>
              </Link>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-6">
            {proposals.map((prop: any) => {
              const job = prop.job_requests
              const customer = job?.profiles
              return (
                <Card key={prop.id} className="border-gray-100 overflow-hidden shadow-sm hover:shadow-md transition-shadow">
                  {/* Job Header */}
                  <div className="px-6 py-4 bg-white border-b border-gray-100 flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <h3 className="font-bold text-gray-900 text-base">{job?.title}</h3>
                      <p className="text-xs text-gray-400 mt-0.5">
                        📍 {job?.city} · ⏱️ {new Date(job?.created_at).toLocaleDateString('tr-TR')}
                      </p>
                    </div>
                    <div className="flex gap-2">
                      <Badge className={urgencyColors[job?.urgency]} variant="secondary">
                        {job?.urgency === 'NORMAL' ? 'Normal' : job?.urgency === 'URGENT' ? 'Acil' : 'Çok Acil'}
                      </Badge>
                      <Badge className={statusColors[prop.status]} variant="secondary">
                        {prop.status === 'PENDING' ? 'Bekliyor' : prop.status === 'ACCEPTED' ? 'Kabul Edildi' : prop.status === 'REJECTED' ? 'Reddedildi' : 'Çekildi'}
                      </Badge>
                    </div>
                  </div>

                  <CardContent className="pt-5 space-y-4">
                    {/* Proposal Details */}
                    <div className="bg-gray-50 rounded-xl p-4 space-y-2 border border-gray-100 text-sm">
                      <div className="flex justify-between items-center text-xs text-gray-400 font-medium">
                        <span>SİZİN TEKLİFİNİZ</span>
                        {prop.estimated_price && (
                          <span className="text-blue-600 font-bold text-sm">
                            €{prop.estimated_price} ({prop.estimated_days} gün)
                          </span>
                        )}
                      </div>
                      <p className="text-gray-700">
                        {prop.message || <span className="text-gray-400 italic">Teklif mesajı henüz yazılmadı. Detay sayfasından yazabilirsiniz.</span>}
                      </p>
                    </div>

                    {/* Customer Info (Unlocked) */}
                    {customer && (
                      <div className="bg-green-50/50 rounded-xl p-4 border border-green-100/50 text-sm space-y-2">
                        <div className="flex items-center gap-2 text-xs font-semibold text-green-800">
                          <User className="h-3.5 w-3.5" /> MÜŞTERİ BİLGİLERİ
                        </div>
                        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-2 text-gray-600">
                          <div className="font-semibold text-gray-900">{customer.full_name || 'İsim belirtilmemiş'}</div>
                          <div className="flex items-center gap-1.5">
                            <Mail className="h-3.5 w-3.5 text-gray-400" />
                            <a href={`mailto:${customer.email}`} className="hover:underline">{customer.email}</a>
                          </div>
                          {customer.phone && (
                            <div className="flex items-center gap-1.5">
                              <Phone className="h-3.5 w-3.5 text-gray-400" />
                              <a href={`tel:${customer.phone}`} className="hover:underline">{customer.phone}</a>
                            </div>
                          )}
                        </div>
                      </div>
                    )}

                    <div className="flex justify-end pt-2">
                      <Link href={`/${locale}/feed/${job?.id}`}>
                        <Button variant="outline" size="sm" className="gap-1.5">
                          Detayı Gör & Düzenle <ExternalLink className="h-3.5 w-3.5" />
                        </Button>
                      </Link>
                    </div>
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