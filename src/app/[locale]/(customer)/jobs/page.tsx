import { createClient } from '@/lib/supabase/server'
import Link from 'next/link'
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Wrench, Plus, Clock, MapPin } from 'lucide-react'
import { redirect } from 'next/navigation'
import { getTranslator } from '@/lib/i18n'

export default async function JobsPage({
  params,
}: {
  params: Promise<{ locale: string }>
}) {
  const { locale } = await params
  const supabase = await createClient()
  const t = getTranslator(locale)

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
    <div className="flex-1 bg-gray-50">


      {/* Content */}
      <div className="max-w-4xl mx-auto px-6 py-8">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">{t('jobs.title')}</h1>
            <p className="text-gray-500 mt-1">{t('jobs.desc')}</p>
          </div>
          <Link href={`/${locale}/jobs/new`}>
            <Button className="bg-blue-600 hover:bg-blue-700 rounded-full">
              <Plus className="mr-2 h-4 w-4" /> {t('jobs.newJob')}
            </Button>
          </Link>
        </div>

        {/* Job listesi */}
        {(!jobs || jobs.length === 0) ? (
          <Card className="border-dashed border-2 border-gray-200">
            <CardContent className="flex flex-col items-center justify-center py-16 text-center">
              <div className="h-16 w-16 rounded-full bg-blue-50 flex items-center justify-center mb-4">
                <Wrench className="h-8 w-8 text-blue-400" />
              </div>
              <h3 className="text-lg font-semibold text-gray-700 mb-2">{t('jobs.noJobsTitle')}</h3>
              <p className="text-gray-400 mb-6 max-w-sm">{t('jobs.noJobsDesc')}</p>
              <Link href={`/${locale}/jobs/new`}>
                <Button className="bg-blue-600 hover:bg-blue-700 rounded-full">
                  <Plus className="mr-2 h-4 w-4" /> {t('jobs.createFirst')}
                </Button>
              </Link>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-4">
            {jobs.map((job: any) => (
              <Link key={job.id} href={`/${locale}/jobs/${job.id}`}>
                <Card className="hover:shadow-md transition-shadow cursor-pointer border-gray-100">
                  <CardContent className="flex items-center justify-between py-5">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-3 mb-1">
                        <h3 className="font-semibold text-gray-900 truncate">{job.title}</h3>
                        <Badge className={statusColors[job.status] || 'bg-gray-100'} variant="secondary">
                          {job.status}
                        </Badge>
                      </div>
                      <div className="flex items-center gap-4 text-sm text-gray-400">
                        <span className="flex items-center gap-1">
                          <MapPin className="h-3.5 w-3.5" /> {job.city} {job.postal_code}
                        </span>
                        <span className="flex items-center gap-1">
                          <Clock className="h-3.5 w-3.5" /> {new Date(job.created_at).toLocaleDateString(locale === 'tr' ? 'tr-TR' : locale === 'fr' ? 'fr-FR' : 'nl-NL')}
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