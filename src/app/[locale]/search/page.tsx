'use client'

import { use, useEffect, Suspense } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { useTranslation } from '@/components/providers/I18nProvider'

function SearchRedirect({ locale }: { locale: string }) {
  const { t } = useTranslation()
  const router = useRouter()
  const searchParams = useSearchParams()

  useEffect(() => {
    const query = searchParams.toString()
    router.replace(`/${locale}/jobs/new${query ? `?${query}` : ''}`)
  }, [locale, router, searchParams])

  return (
    <div className="flex-1 flex flex-col items-center justify-center bg-gray-50 min-h-screen">
      <div className="h-8 w-8 rounded-lg bg-gradient-to-br from-blue-600 to-cyan-500 flex items-center justify-center animate-spin mb-4">
        <div className="h-4 w-4 bg-white rounded-xs" />
      </div>
      <p className="text-gray-500 font-medium text-sm animate-pulse">
        {t('search.redirecting')}
      </p>
    </div>
  )
}

export default function SearchPage({
  params,
}: {
  params: Promise<{ locale: string }>
}) {
  const { locale } = use(params)
  const { t } = useTranslation()
  return (
    <Suspense fallback={
      <div className="flex-1 flex items-center justify-center bg-gray-50 min-h-screen">
        <p className="text-muted-foreground animate-pulse">{t('search.loading')}</p>
      </div>
    }>
      <SearchRedirect locale={locale} />
    </Suspense>
  )
}
