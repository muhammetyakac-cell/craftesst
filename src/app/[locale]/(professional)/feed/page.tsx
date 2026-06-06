import { createClient } from '@/lib/supabase/server'
import Link from 'next/link'
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Wrench, MapPin, Clock, AlertTriangle, Lock, Unlock, CheckCircle2, Search } from 'lucide-react'
import { redirect } from 'next/navigation'
import { getTranslator } from '@/lib/i18n'
import { AnimatedFeedList, AnimatedFeedCard } from '@/components/feed/AnimatedFeedList'
import { AnimatedSection } from '@/components/animations'
import { FeedFilterBar } from '@/components/feed/FeedFilterBar'
import { EmptyState } from '@/components/ui/empty-state'
import type { Metadata } from 'next'

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>
}): Promise<Metadata> {
  const { locale } = await params
  const t = await getTranslator(locale)

  return {
    title: t('feed.title') + ' | CraftMatch',
    description: t('feed.desc'),
  }
}
export default async function FeedPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>
  searchParams?: Promise<{ category?: string; city?: string; urgency?: string; sort?: string }>
}) {
  const { locale } = await params
  const sp = searchParams ? await searchParams : {}
  const supabase = await createClient()
  const t = await getTranslator(locale)

  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect(`/${locale}/login`)

  const { data: professional } = await supabase
    .from('professionals')
    .select('id, token_balance, is_active, display_name, city')
    .eq('user_id', user.id)
    .single()

  const professionalId = professional?.id

  const categoryNameField = locale === 'nl' ? 'name_nl' : locale === 'fr' ? 'name_fr' : locale === 'tr' ? 'name_tr' : 'name_en'

  const { data: allCategories } = await supabase
    .from('service_categories')
    .select(`id, slug, ${categoryNameField}`)
    .eq('is_active', true)
    .order('id')

  const categories = (allCategories || []).map((c: any) => ({
    id: c.id,
    name: c[categoryNameField] || c.name_en,
    slug: c.slug,
  }))

  const { data: proCategories } = professionalId
    ? await supabase
        .from('professional_categories')
        .select('category_id')
        .eq('professional_id', professionalId)
    : { data: null }

  const proCategoryIds = new Set((proCategories || []).map((pc: any) => pc.category_id))

  // Fetch proposals for this professional (to show unlock/applied status on cards)
  const { data: myProposals } = professionalId
    ? await supabase
        .from('proposals')
        .select('job_request_id, contact_unlocked, status')
        .eq('professional_id', professionalId)
    : { data: null }

  const proposalMap = new Map<string, { contact_unlocked: boolean; status: string }>()
  for (const p of myProposals || []) {
    proposalMap.set(p.job_request_id, { contact_unlocked: p.contact_unlocked ?? false, status: p.status ?? 'PENDING' })
  }

  // Build query
  let query = supabase
    .from('job_requests')
    .select(`*, service_categories(slug, ${categoryNameField}, token_cost)`)
    .eq('status', 'OPEN')

  const activeCategory = sp.category
  const activeCity = sp.city
  const activeUrgency = sp.urgency
  const activeSort = sp.sort || 'newest'

  if (activeCategory) {
    query = query.eq('category_id', Number(activeCategory))
  }
  if (activeCity) {
    query = query.ilike('city', `%${activeCity}%`)
  }
  if (activeUrgency) {
    query = query.eq('urgency', activeUrgency as "NORMAL" | "URGENT" | "EMERGENCY")
  }

  if (activeSort === 'oldest') {
    query = query.order('created_at', { ascending: true })
  } else {
    query = query.order('created_at', { ascending: false })
  }

  const { data: jobs } = await query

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

        <FeedFilterBar
          categories={categories}
          locale={locale}
          defaultCity={professional?.city}
          activeCategoryId={activeCategory}
          activeCity={activeCity}
          activeUrgency={activeUrgency}
          activeSort={activeSort}
        />

        {(!jobs || jobs.length === 0) ? (
          <div className="py-8">
            <EmptyState
              imageSrc="/images/empty_jobs.png"
              title={activeCategory || activeCity || activeUrgency ? t('common.noJobsFound') : t('empty.proFeed.title')}
              description={activeCategory || activeCity || activeUrgency ? t('common.changeFilters') : t('empty.proFeed.desc')}
              actionLabel={t('empty.proFeed.action')}
              actionHref={`/${locale}/feed`}
            />
          </div>
        ) : (
          <>
            <p className="text-sm text-muted-foreground mb-4">
              {jobs.length} {t('common.jobsFound')}
            </p>
            <AnimatedFeedList>
              {jobs.map((job: any) => {
                const myProposal = proposalMap.get(job.id)
                const isUnlocked = myProposal?.contact_unlocked
                const proposalStatus = myProposal?.status
                const isMyCategory = proCategoryIds.has(job.category_id)
                const catName = job.service_categories?.[categoryNameField] || job.service_categories?.name_en || ''

                return (
                  <AnimatedFeedCard key={job.id}>
                    <Link href={`/${locale}/feed/${job.id}`}>
                      <Card className={`hover:shadow-md transition-all cursor-pointer border group ${
                        proposalStatus === 'ACCEPTED' ? 'border-green-300 bg-green-50/30' :
                        isUnlocked ? 'border-amber-200' : 'border-gray-100'
                      }`}>
                        <CardContent className="py-5">
                          <div className="flex items-start justify-between mb-3">
                            <div className="flex-1 min-w-0">
                              <div className="flex items-center gap-2 mb-1.5">
                                {proposalStatus === 'ACCEPTED' ? (
                                  <CheckCircle2 className="h-4 w-4 text-green-600 shrink-0" />
                                ) : isUnlocked ? (
                                  <Unlock className="h-4 w-4 text-amber-500 shrink-0" />
                                ) : (
                                  <Lock className="h-4 w-4 text-muted-foreground shrink-0" />
                                )}
                                <h3 className="font-semibold text-gray-900 truncate group-hover:text-blue-600 transition-colors">
                                  {job.title}
                                </h3>
                              </div>
                              <p className="text-sm text-gray-500 line-clamp-2">{job.description}</p>
                            </div>
                            <div className="flex items-center gap-2 shrink-0">
                              {!isMyCategory && proCategoryIds.size > 0 && (
                                <Badge variant="outline" className="text-xs text-purple-600 border-purple-200 bg-purple-50">
                                  {t('common.otherCategory')}
                                </Badge>
                              )}
                              {proposalStatus === 'ACCEPTED' && (
                                <Badge className="bg-green-100 text-green-700" variant="secondary">
                                  {t('common.accepted')}
                                </Badge>
                              )}
                              {isUnlocked && proposalStatus !== 'ACCEPTED' && (
                                <Badge className="bg-amber-100 text-amber-900 dark:bg-amber-900/30 dark:text-amber-500" variant="secondary">
                                  {t('common.applied')}
                                </Badge>
                              )}
                              <Badge className={urgencyColors[job.urgency] || ''} variant="secondary">
                                {urgencyLabels[job.urgency] || job.urgency}
                              </Badge>
                            </div>
                          </div>
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-4 text-sm text-muted-foreground">
                              <span className="flex items-center gap-1">
                                <MapPin className="h-3.5 w-3.5" /> {job.city} {job.postal_code}
                              </span>
                              <span className="flex items-center gap-1">
                                <Clock className="h-3.5 w-3.5" /> {new Date(job.created_at).toLocaleDateString(locale)}
                              </span>
                              {catName && (
                                <span className="text-xs text-muted-foreground hidden sm:inline">
                                  • {catName}
                                </span>
                              )}
                            </div>
                            <Badge variant="outline" className="text-xs">
                              🪙 {job.service_categories?.token_cost || 1} {t('feed.tokenCost')}
                            </Badge>
                          </div>
                        </CardContent>
                      </Card>
                    </Link>
                  </AnimatedFeedCard>
                )
              })}
            </AnimatedFeedList>
          </>
        )}
      </div>
    </div>
  )
}
