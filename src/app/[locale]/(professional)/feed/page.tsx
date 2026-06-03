import { createClient } from '@/lib/supabase/server'
import Link from 'next/link'
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Wrench, MapPin, Clock, AlertTriangle, Lock } from 'lucide-react'
import { redirect } from 'next/navigation'
import { getTranslator } from '@/lib/i18n'
import { AnimatedFeedList, AnimatedFeedCard } from '@/components/feed/AnimatedFeedList'
import { AnimatedSection, PageTransition } from '@/components/animations'

export default async function FeedPage({
  params,
}: {
  params: Promise<{ locale: string }>
}) {
  const { locale } = await params
  const supabase = await createClient()
  const t = getTranslator(locale)

  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect(`/${locale}/login`)

  // Professional bilgileri kontrol et
  const { data: professional } = await supabase
    .from('professionals')
    .select('id, token_balance, is_active, display_name')
    .eq('user_id', user.id)
    .single()

  // Açık iş taleplerini çek
  const { data: jobs } = await supabase
    .from('job_requests')
    .select('*, service_categories(slug, name_en, token_cost)')
    .eq('status', 'OPEN')
    .order('created_at', { ascending: false })

  const urgencyColors: Record<string, string> = {
    'NORMAL': 'bg-gray-100 text-gray-600',
    'URGENT': 'bg-orange-100 text-orange-700',
    'EMERGENCY': 'bg-red-100 text-red-700',
  }

  const urgencyLabels: Record<string, string> = {
    'NORMAL': t('feed.urgencyNormal'),
    'URGENT': t('feed.urgencyUrgent'),
    'EMERGENCY': t('feed.urgencyEmergency'),
  }

  return (
    <div className="flex-1 bg-gray-50">

      <div className="max-w-4xl mx-auto px-6 py-8">
        <AnimatedSection as="div" className="mb-8">
          <h1 className="text-2xl font-bold text-gray-900">{t('feed.title')}</h1>
          <p className="text-gray-500 mt-1">{t('feed.desc')}</p>
        </AnimatedSection>

        {/* Usta aktif değilse uyarı göster */}
        {professional && !professional.is_active && (
          <AnimatedSection as="div" className="mb-6">
            <div className="p-4 bg-yellow-50 rounded-xl border border-yellow-200 flex items-start gap-3">
              <AlertTriangle className="h-5 w-5 text-yellow-600 shrink-0 mt-0.5" />
              <div>
                <p className="text-sm font-semibold text-yellow-800">{t('feed.notApprovedTitle')}</p>
                <p className="text-sm text-yellow-600">{t('feed.notApprovedDesc')}</p>
              </div>
            </div>
          </AnimatedSection>
        )}

        {/* İş listesi — Stagger animasyonu */}
        {(!jobs || jobs.length === 0) ? (
          <AnimatedSection as="div">
            <Card className="border-dashed border-2 border-gray-200">
              <CardContent className="flex flex-col items-center justify-center py-16 text-center">
                <div className="h-16 w-16 rounded-full bg-blue-50 flex items-center justify-center mb-4">
                  <Wrench className="h-8 w-8 text-blue-400" />
                </div>
                <h3 className="text-lg font-semibold text-gray-700 mb-2">{t('feed.noJobsTitle')}</h3>
                <p className="text-gray-400 max-w-sm">{t('feed.noJobsDesc')}</p>
              </CardContent>
            </Card>
          </AnimatedSection>
        ) : (
          <AnimatedFeedList>
            {jobs.map((job: any) => (
              <AnimatedFeedCard key={job.id}>
                <Link href={`/${locale}/feed/${job.id}`}>
                  <Card className="hover:shadow-md transition-all cursor-pointer border-gray-100 group">
                    <CardContent className="py-5">
                      <div className="flex items-start justify-between mb-3">
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 mb-1.5">
                            <Lock className="h-4 w-4 text-gray-400" />
                            <h3 className="font-semibold text-gray-900 truncate group-hover:text-blue-600 transition-colors">{job.title}</h3>
                          </div>
                          <p className="text-sm text-gray-500 line-clamp-2">{job.description}</p>
                        </div>
                        <Badge className={urgencyColors[job.urgency] || ''} variant="secondary">
                          {urgencyLabels[job.urgency] || job.urgency}
                        </Badge>
                      </div>
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-4 text-sm text-gray-400">
                          <span className="flex items-center gap-1">
                            <MapPin className="h-3.5 w-3.5" /> {job.city} {job.postal_code}
                          </span>
                          <span className="flex items-center gap-1">
                            <Clock className="h-3.5 w-3.5" /> {new Date(job.created_at).toLocaleDateString(locale === 'tr' ? 'tr-TR' : locale === 'fr' ? 'fr-FR' : 'nl-NL')}
                          </span>
                        </div>
                        <Badge variant="outline" className="text-xs">
                          🪙 {job.service_categories?.token_cost || 1} {t('feed.tokenCost')}
                        </Badge>
                      </div>
                    </CardContent>
                  </Card>
                </Link>
              </AnimatedFeedCard>
            ))}
          </AnimatedFeedList>
        )}
      </div>
    </div>
  )
}