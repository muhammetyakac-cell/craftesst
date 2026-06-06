import { createClient } from '@/lib/supabase/server'
import Link from 'next/link'
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Wrench, Plus, Clock, MapPin } from 'lucide-react'
import { redirect } from 'next/navigation'
import { getTranslator } from '@/lib/i18n'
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
    title: t('jobs.title') + ' | CraftMatch',
    description: t('jobs.desc'),
  }
}
export default async function JobsPage({
  params,
}: {
  params: Promise<{ locale: string }>
}) {
  const { locale } = await params
  const supabase = await createClient()
  const t = await getTranslator(locale)

  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect(`/${locale}/login`)

  // Kullanıcının taleplerini çek
  const { data: jobs } = await supabase
    .from('job_requests')
    .select('*, service_categories(slug, name_en)')
    .eq('user_id', user.id)
    .order('created_at', { ascending: false })

  const statusColors: Record<string, string> = {
    'OPEN': 'bg-green-100 text-green-700',
    'IN_PROGRESS': 'bg-blue-100 text-blue-700',
    'COMPLETED': 'bg-gray-100 text-gray-700',
    'EXPIRED': 'bg-yellow-100 text-yellow-700',
    'CANCELLED': 'bg-red-100 text-red-700',
  }

  return (
    <div className="flex-1 bg-gray-50 dark:bg-slate-900 min-h-screen">


      {/* Content */}
      <div className="max-w-4xl mx-auto px-6 py-8">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between mb-8 gap-4">
          <div>
            <h1 className="text-2xl font-bold text-gray-900 dark:text-white">{t('jobs.title')}</h1>
            <p className="text-gray-500 dark:text-muted-foreground mt-1">{t('jobs.desc')}</p>
          </div>
          <Link href={`/${locale}/jobs/new`}>
            <Button className="bg-blue-600 hover:bg-blue-700 text-white rounded-full">
              <Plus className="mr-2 h-4 w-4" /> {t('jobs.newJob')}
            </Button>
          </Link>
        </div>

        {/* Job listesi */}
        {(!jobs || jobs.length === 0) ? (
          <div className="py-8">
            <EmptyState
              imageSrc="/images/empty_jobs.png"
              title={t('empty.customerJobs.title')}
              description={t('empty.customerJobs.desc')}
              actionLabel={t('empty.customerJobs.action')}
              actionHref={`/${locale}/jobs/new`}
            />
          </div>
        ) : (
          <div className="space-y-4">
            {jobs.map((job: any) => (
              <Link key={job.id} href={`/${locale}/jobs/${job.id}`}>
                <Card className="hover:shadow-md transition-shadow cursor-pointer border-gray-100 dark:border-slate-800 bg-white dark:bg-slate-950">
                  <CardContent className="flex items-center justify-between py-5">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-3 mb-1.5">
                        <h3 className="font-semibold text-gray-900 dark:text-white truncate">{job.title}</h3>
                        <Badge className={statusColors[job.status] || 'bg-gray-100 dark:bg-slate-800 dark:text-muted-foreground'} variant="secondary">
                          {job.status}
                        </Badge>
                      </div>
                      <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-gray-500 dark:text-muted-foreground">
                        <span className="flex items-center gap-1.5">
                          <MapPin className="h-3.5 w-3.5 text-muted-foreground" /> {job.city} {job.postal_code}
                        </span>
                        <span className="flex items-center gap-1.5">
                          <Clock className="h-3.5 w-3.5 text-muted-foreground" /> {new Date(job.created_at).toLocaleDateString(locale)}
                        </span>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}