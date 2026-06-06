import { DashboardSidebar } from '@/components/layout/DashboardSidebar'
import { BottomNav } from '@/components/layout/BottomNav'
import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'

export default async function ProfessionalLayout({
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

  if (profile.role !== 'PROFESSIONAL' && profile.role !== 'ADMIN') {
    // If customer, redirect to jobs
    if (profile.role === 'CUSTOMER') {
      redirect(`/${locale}/jobs`)
    }
    redirect(`/${locale}`)
  }

  let profileData = null
  if (profile.role === 'PROFESSIONAL') {
    const { data: professional } = await supabase
      .from('professionals')
      .select('*')
      .eq('user_id', user.id)
      .single()

    if (!professional) {
      redirect(`/${locale}/signup/professional`)
    }
    
    // Merge profile and professional data for the sidebar
    profileData = { ...profile, ...professional }
  } else if (profile.role === 'ADMIN') {
    profileData = { ...profile, display_name: 'Admin' }
  }

  return (
    <div className="flex min-h-screen bg-slate-50 dark:bg-slate-950">
      <DashboardSidebar locale={locale} role="PROFESSIONAL" profileData={profileData} />
      <div className="flex-1 ml-0 sm:ml-20 lg:ml-72 pb-16 sm:pb-0">
        {children}
      </div>
      <BottomNav locale={locale} role="PROFESSIONAL" />
    </div>
  )
}
