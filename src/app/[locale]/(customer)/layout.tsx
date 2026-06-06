import { DashboardSidebar } from '@/components/layout/DashboardSidebar'
import { BottomNav } from '@/components/layout/BottomNav'
import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'

export default async function CustomerLayout({
  children,
  params,
}: {
  children: React.ReactNode
  params: Promise<{ locale: string }>
}) {
  const { locale } = await params
  const supabase = await createClient()
  
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) {
    redirect(`/${locale}/login`)
  }

  // Get user profile
  const { data: profile } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', user.id)
    .single()

  if (!profile) {
    redirect(`/${locale}/login`)
  }

  if (profile.role !== 'CUSTOMER' && profile.role !== 'ADMIN') {
    // If professional, redirect to feed
    if (profile.role === 'PROFESSIONAL') {
      redirect(`/${locale}/feed`)
    }
    redirect(`/${locale}`)
  }

  return (
    <div className="flex min-h-screen bg-slate-50 dark:bg-slate-950">
      <DashboardSidebar locale={locale} role="CUSTOMER" profileData={profile} />
      <div className="flex-1 ml-0 sm:ml-20 lg:ml-72 pb-16 sm:pb-0">
        {children}
      </div>
      <BottomNav locale={locale} role="CUSTOMER" />
    </div>
  )
}
