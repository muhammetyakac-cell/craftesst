import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import Link from 'next/link'
import { Button } from "@/components/ui/button"
import { ShieldCheck } from 'lucide-react'
import ProfileClient from './profile-client'

export async function generateMetadata({ params }: { params: Promise<{ slug: string; locale: string }> }) {
  const { slug } = await params
  const supabase = await createClient()

  const { data: pro } = await supabase
    .from('professionals')
    .select('display_name, city')
    .eq('id', slug)
    .single()

  if (!pro) return { title: 'Usta Profili | CraftMatch' }

  // Ustanın kategorilerini çekelim
  const { data: catData } = await supabase
    .from('professional_categories')
    .select('service_categories(name_en)')
    .eq('professional_id', slug)

  const catNames = catData?.map((c: any) => c.service_categories?.name_en).filter(Boolean).join(', ') || 'Hizmet Uzmanı'

  return {
    title: `${pro.display_name} - ${pro.city} ${catNames} | CraftMatch`,
    description: `${pro.display_name} referans çalışmaları, portfolyo galerisi ve müşteri yorumları. Belçika ${pro.city} bölgesinde ${catNames} uzmanı olarak hizmet vermektedir.`,
    openGraph: {
      title: `${pro.display_name} - ${pro.city} ${catNames}`,
      description: `${pro.display_name} referans çalışmaları ve müşteri yorumları.`,
      type: 'profile',
    }
  }
}

export default async function ProfessionalProfilePage({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>
}) {
  const { locale, slug } = await params
  const supabase = await createClient()

  const { data: { user } } = await supabase.auth.getUser()
  if (!user) {
    redirect(`/${locale}/login`)
  }

  // 1. Fetch professional details
  const { data: pro } = await supabase
    .from('professionals')
    .select('*')
    .eq('id', slug)
    .single()

  if (!pro) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center bg-gray-50 dark:bg-slate-900 min-h-screen space-y-4">
        <p className="text-gray-500 font-medium">Usta profili bulunamadı veya pasif durumda.</p>
        <Link href={`/${locale}`}>
          <Button className="bg-blue-600 hover:bg-blue-700 text-white rounded-lg">Ana Sayfaya Dön</Button>
        </Link>
      </div>
    )
  }

  // Authorization check
  const { data: profile } = await supabase
    .from('profiles')
    .select('role')
    .eq('id', user.id)
    .single()

  const isAdmin = profile?.role === 'ADMIN'
  const isOwner = pro.user_id === user.id

  let authorized = isAdmin || isOwner

  if (!authorized) {
    // Check if the professional has a proposal on any job owned by the current user
    const { data: customerJobs } = await supabase
      .from('job_requests')
      .select('id')
      .eq('user_id', user.id)

    if (customerJobs && customerJobs.length > 0) {
      const jobIds = customerJobs.map(j => j.id)
      const { data: hasProposal } = await supabase
        .from('proposals')
        .select('id')
        .eq('professional_id', pro.id)
        .in('job_request_id', jobIds)
        .limit(1)

      if (hasProposal && hasProposal.length > 0) {
        authorized = true
      }
    }
  }

  if (!authorized) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center bg-gray-50 dark:bg-slate-900 min-h-screen space-y-4 px-6 text-center">
        <ShieldCheck className="h-16 w-16 text-red-400 mb-2" />
        <h2 className="text-2xl font-bold text-gray-800 dark:text-white">Erişim Reddedildi</h2>
        <p className="text-gray-500 dark:text-muted-foreground font-medium max-w-md">
          Platform kuralları gereği, sadece size <strong>teklif vermiş olan</strong> ustaların profillerini görüntüleyebilirsiniz.
        </p>
        <Link href={`/${locale}/jobs`}>
          <Button className="bg-blue-600 hover:bg-blue-700 text-white rounded-lg mt-4">Taleplerime Dön</Button>
        </Link>
      </div>
    )
  }

  // 2. Fetch categories
  const { data: catData } = await supabase
    .from('professional_categories')
    .select('service_categories(*)')
    .eq('professional_id', pro.id)

  const categories = catData?.map((c: any) => c.service_categories).filter(Boolean) || []

  // 3. Fetch reviews
  const { data: reviews } = await supabase
    .from('reviews')
    .select('*, profiles(full_name)')
    .eq('professional_id', pro.id)
    .order('created_at', { ascending: false })

  // 4. Fetch portfolios
  const { data: portfolios } = await supabase
    .from('professional_portfolios')
    .select('*')
    .eq('professional_id', pro.id)
    .order('created_at', { ascending: false })

  return (
    <ProfileClient 
      pro={pro}
      categories={categories}
      reviews={reviews || []}
      portfolioItems={portfolios || []}
      locale={locale}
    />
  )
}