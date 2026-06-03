'use server'

import { createClient } from '@/lib/supabase/server'
import { revalidatePath } from 'next/cache'
import { sendProfessionalApprovedEmail } from '@/lib/mail'

export async function approveProfessional(professionalId: string) {
  const supabase = await createClient()

  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: 'UNAUTHORIZED' }

  // Admin kontrolü
  const { data: profile } = await supabase
    .from('profiles')
    .select('role')
    .eq('id', user.id)
    .single()

  if (profile?.role !== 'ADMIN') return { error: 'NOT_ADMIN' }

  // Professional'ı onayla
  const { error: updateError } = await supabase
    .from('professionals')
    .update({ is_active: true })
    .eq('id', professionalId)

  if (updateError) return { error: updateError.message }

  // Mevcut bakiyeyi al
  const { data: pro } = await supabase
    .from('professionals')
    .select('token_balance')
    .eq('id', professionalId)
    .single()

  const currentBalance = pro?.token_balance || 0

  // 3 token hediye et
  const { error: tokenError } = await supabase
    .from('token_transactions')
    .insert({
      professional_id: professionalId,
      type: 'GIFT',
      amount: 3,
      balance_before: currentBalance,
      balance_after: currentBalance + 3,
      package_name: 'welcome_gift',
      expires_at: new Date(Date.now() + 90 * 24 * 60 * 60 * 1000).toISOString(),
    })

  if (tokenError) return { error: tokenError.message }

  // Bakiyeyi güncelle
  await supabase
    .from('professionals')
    .update({ token_balance: currentBalance + 3 })
    .eq('id', professionalId)

  // Usta e-postasını çek ve onay maili gönder
  const { data: proDetails } = await supabase
    .from('professionals')
    .select('display_name, profiles(email)')
    .eq('id', professionalId)
    .single()

  const profilesObj: any = Array.isArray(proDetails?.profiles)
    ? proDetails.profiles[0]
    : proDetails?.profiles

  if (proDetails && profilesObj?.email) {
    try {
      await sendProfessionalApprovedEmail(profilesObj.email, proDetails.display_name)
    } catch (mailErr) {
      console.error("Failed to send approval email:", mailErr)
    }
  }

  revalidatePath('/admin/professionals')
  return { success: true }
}

export async function rejectProfessional(professionalId: string, reason: string) {
  const supabase = await createClient()

  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: 'UNAUTHORIZED' }

  const { data: profile } = await supabase
    .from('profiles')
    .select('role')
    .eq('id', user.id)
    .single()

  if (profile?.role !== 'ADMIN') return { error: 'NOT_ADMIN' }

  // Professional'ı sil (veya deaktif bırak)
  const { error: deleteError } = await supabase
    .from('professionals')
    .delete()
    .eq('id', professionalId)

  if (deleteError) return { error: deleteError.message }

  revalidatePath('/admin/professionals')
  return { success: true }
}

export async function makeAdmin(userId: string) {
  const supabase = await createClient()

  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: 'UNAUTHORIZED' }

  // İlk admin için: eğer hiç admin yoksa, kendi kendini admin yapsın
  const { data: admins } = await supabase
    .from('profiles')
    .select('id')
    .eq('role', 'ADMIN')

  if (admins && admins.length > 0) {
    // Zaten admin varsa, sadece admin yapabilir
    const { data: profile } = await supabase
      .from('profiles')
      .select('role')
      .eq('id', user.id)
      .single()

    if (profile?.role !== 'ADMIN') return { error: 'NOT_ADMIN' }
  }

  const { error } = await supabase
    .from('profiles')
    .update({ role: 'ADMIN' })
    .eq('id', userId)

  if (error) return { error: error.message }

  revalidatePath('/admin')
  return { success: true }
}

export async function verifyProfessionalField(
  professionalId: string,
  field: 'kbo_verified' | 'btw_verified' | 'id_verified' | 'insurance_verified',
  status: boolean
) {
  const supabase = await createClient()

  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: 'UNAUTHORIZED' }

  const { data: profile } = await supabase
    .from('profiles')
    .select('role')
    .eq('id', user.id)
    .single()

  if (profile?.role !== 'ADMIN') return { error: 'NOT_ADMIN' }

  const { error } = await supabase
    .from('professionals')
    .update({ [field]: status })
    .eq('id', professionalId)

  if (error) return { error: error.message }

  revalidatePath('/admin/professionals')
  revalidatePath(`/admin/professionals/${professionalId}`)
  return { success: true }
}

export async function updateProfessionalActiveState(
  professionalId: string,
  isActive: boolean
) {
  const supabase = await createClient()

  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: 'UNAUTHORIZED' }

  const { data: profile } = await supabase
    .from('profiles')
    .select('role')
    .eq('id', user.id)
    .single()

  if (profile?.role !== 'ADMIN') return { error: 'NOT_ADMIN' }

  const { error } = await supabase
    .from('professionals')
    .update({ is_active: isActive })
    .eq('id', professionalId)

  if (error) return { error: error.message }

  revalidatePath('/admin/professionals')
  revalidatePath(`/admin/professionals/${professionalId}`)
  return { success: true }
}

export async function adjustProfessionalTokens(
  professionalId: string,
  amount: number,
  reason: string,
  txType: 'GIFT' | 'PURCHASE' | 'SPEND' | 'EXPIRE'
) {
  const supabase = await createClient()

  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: 'UNAUTHORIZED' }

  const { data: profile } = await supabase
    .from('profiles')
    .select('role')
    .eq('id', user.id)
    .single()

  if (profile?.role !== 'ADMIN') return { error: 'NOT_ADMIN' }

  // Ustanın mevcut bakiyesini al
  const { data: pro } = await supabase
    .from('professionals')
    .select('token_balance')
    .eq('id', professionalId)
    .single()

  if (!pro) return { error: 'PROFESSIONAL_NOT_FOUND' }

  const currentBalance = pro.token_balance || 0
  const newBalance = currentBalance + amount

  // 1. Transaction logu oluştur
  const { error: txError } = await supabase
    .from('token_transactions')
    .insert({
      professional_id: professionalId,
      type: txType,
      amount: amount,
      balance_before: currentBalance,
      balance_after: newBalance,
      package_name: reason || 'manual_adjustment',
    })

  if (txError) return { error: txError.message }

  // 2. Usta bakiyesini güncelle
  const { error: proUpdateError } = await supabase
    .from('professionals')
    .update({ token_balance: newBalance })
    .eq('id', professionalId)

  if (proUpdateError) return { error: proUpdateError.message }

  revalidatePath('/admin/professionals')
  revalidatePath('/admin/tokens')
  revalidatePath(`/admin/professionals/${professionalId}`)
  return { success: true }
}

export async function updateJobStatus(
  jobId: string,
  status: 'OPEN' | 'IN_PROGRESS' | 'COMPLETED' | 'CANCELLED' | 'EXPIRED'
) {
  const supabase = await createClient()

  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: 'UNAUTHORIZED' }

  const { data: profile } = await supabase
    .from('profiles')
    .select('role')
    .eq('id', user.id)
    .single()

  if (profile?.role !== 'ADMIN') return { error: 'NOT_ADMIN' }

  const { error } = await supabase
    .from('job_requests')
    .update({ status })
    .eq('id', jobId)

  if (error) return { error: error.message }

  revalidatePath('/admin/jobs')
  revalidatePath('/jobs')
  revalidatePath(`/jobs/${jobId}`)
  return { success: true }
}

export async function deleteJobRequest(jobId: string) {
  const supabase = await createClient()

  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: 'UNAUTHORIZED' }

  const { data: profile } = await supabase
    .from('profiles')
    .select('role')
    .eq('id', user.id)
    .single()

  if (profile?.role !== 'ADMIN') return { error: 'NOT_ADMIN' }

  const { error } = await supabase
    .from('job_requests')
    .delete()
    .eq('id', jobId)

  if (error) return { error: error.message }

  revalidatePath('/admin/jobs')
  revalidatePath('/jobs')
  return { success: true }
}

export async function deleteReview(reviewId: number) {
  const supabase = await createClient()

  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: 'UNAUTHORIZED' }

  const { data: profile } = await supabase
    .from('profiles')
    .select('role')
    .eq('id', user.id)
    .single()

  if (profile?.role !== 'ADMIN') return { error: 'NOT_ADMIN' }

  // 1. Get review info (to know professional_id)
  const { data: review } = await supabase
    .from('reviews')
    .select('professional_id')
    .eq('id', reviewId)
    .single()

  if (!review) return { error: 'REVIEW_NOT_FOUND' }

  const proId = review.professional_id

  // 2. Delete the review
  const { error: deleteError } = await supabase
    .from('reviews')
    .delete()
    .eq('id', reviewId)

  if (deleteError) return { error: deleteError.message }

  // 3. Recalculate stats for the professional
  const { data: reviews } = await supabase
    .from('reviews')
    .select('rating')
    .eq('professional_id', proId)

  const count = reviews?.length || 0
  const avg = count > 0 
    ? parseFloat((reviews!.reduce((acc, curr) => acc + curr.rating, 0) / count).toFixed(2)) 
    : null

  // 4. Update professional stats
  const { error: proError } = await supabase
    .from('professionals')
    .update({
      avg_rating: avg,
      total_reviews: count
    })
    .eq('id', proId)

  if (proError) return { error: proError.message }

  revalidatePath('/admin/reviews')
  revalidatePath(`/admin/professionals/${proId}`)
  return { success: true }
}

export async function createCategory({
  slug,
  nameNL,
  nameFR,
  nameEN,
  tokenCost,
  icon,
}: {
  slug: string
  nameNL: string
  nameFR: string
  nameEN: string
  tokenCost: number
  icon?: string
}) {
  const supabase = await createClient()

  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: 'UNAUTHORIZED' }

  const { data: profile } = await supabase
    .from('profiles')
    .select('role')
    .eq('id', user.id)
    .single()

  if (profile?.role !== 'ADMIN') return { error: 'NOT_ADMIN' }

  const { error } = await supabase
    .from('service_categories')
    .insert({
      slug,
      name_nl: nameNL,
      name_fr: nameFR,
      name_en: nameEN,
      token_cost: tokenCost,
      icon: icon || 'Wrench',
      is_active: true
    })

  if (error) return { error: error.message }

  revalidatePath('/admin/categories')
  return { success: true }
}

export async function updateCategory(
  id: number,
  {
    nameNL,
    nameFR,
    nameEN,
    tokenCost,
    icon,
    isActive,
  }: {
    nameNL: string
    nameFR: string
    nameEN: string
    tokenCost: number
    icon?: string
    isActive: boolean
  }
) {
  const supabase = await createClient()

  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: 'UNAUTHORIZED' }

  const { data: profile } = await supabase
    .from('profiles')
    .select('role')
    .eq('id', user.id)
    .single()

  if (profile?.role !== 'ADMIN') return { error: 'NOT_ADMIN' }

  const { error } = await supabase
    .from('service_categories')
    .update({
      name_nl: nameNL,
      name_fr: nameFR,
      name_en: nameEN,
      token_cost: tokenCost,
      icon: icon || 'Wrench',
      is_active: isActive
    })
    .eq('id', id)

  if (error) return { error: error.message }

  revalidatePath('/admin/categories')
  return { success: true }
}

export async function getCampaignSettings() {
  const supabase = await createClient()
  const { data, error } = await supabase
    .from('campaign_settings')
    .select('*')
    .eq('id', 1)
    .single()

  if (error) return { error: error.message }
  return { success: true, settings: data }
}

export async function updateCampaignSettings(
  weeklyGiftEnabled: boolean,
  monthlyGiftEnabled: boolean
) {
  const supabase = await createClient()

  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: 'UNAUTHORIZED' }

  const { data: profile } = await supabase
    .from('profiles')
    .select('role')
    .eq('id', user.id)
    .single()

  if (profile?.role !== 'ADMIN') return { error: 'NOT_ADMIN' }

  const { error } = await supabase
    .from('campaign_settings')
    .update({
      weekly_gift_enabled: weeklyGiftEnabled,
      monthly_gift_enabled: monthlyGiftEnabled,
      updated_at: new Date().toISOString()
    })
    .eq('id', 1)

  if (error) return { error: error.message }

  revalidatePath('/admin/tokens')
  return { success: true }
}

export async function getAdminStatsReport() {
  const supabase = await createClient()

  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: 'UNAUTHORIZED' }

  // Admin check
  const { data: profile } = await supabase
    .from('profiles')
    .select('role')
    .eq('id', user.id)
    .single()

  if (profile?.role !== 'ADMIN') return { error: 'NOT_ADMIN' }

  // 1. Try to fetch from reports table
  const { data: report } = await supabase
    .from('system_stats_reports')
    .select('*')
    .eq('report_type', 'admin_dashboard_metrics')
    .maybeSingle()

  if (report) {
    return {
      success: true,
      fromCache: true,
      stats: report.data,
      calculatedAt: report.calculated_at
    }
  }

  // 2. Fallback: calculate on the fly if report doesn't exist yet
  const stats = await calculateAndSaveStats(supabase)
  return {
    success: true,
    fromCache: false,
    stats,
    calculatedAt: new Date().toISOString()
  }
}

// Internal helper to calculate metrics (also called by Cron)
export async function calculateAndSaveStats(supabaseInstance: any) {
  // A. Professionals stats
  const { data: pros } = await supabaseInstance
    .from('professionals')
    .select('is_active')

  const totalPros = pros?.length || 0
  const pendingProsCount = pros?.filter((p: any) => !p.is_active).length || 0

  // B. Job requests stats
  const { data: jobs } = await supabaseInstance
    .from('job_requests')
    .select('status, created_at, city, category_id')

  const activeJobsCount = jobs?.filter((j: any) => j.status === 'OPEN').length || 0

  // C. Proposals count
  const { count: proposalsCount } = await supabaseInstance
    .from('proposals')
    .select('*', { count: 'exact', head: true })

  // D. Token transactions stats
  const { data: txs } = await supabaseInstance
    .from('token_transactions')
    .select('type, amount, amount_paid')
    .eq('type', 'PURCHASE')

  let purchasedTokensSum = 0
  let revenueSum = 0
  if (txs) {
    txs.forEach((tx: any) => {
      purchasedTokensSum += tx.amount || 0
      revenueSum += tx.amount_paid || 0
    });
  }

  // E. Completed jobs this month
  const monthStart = new Date()
  monthStart.setDate(1)
  monthStart.setHours(0, 0, 0, 0)
  const completedJobsThisMonth = jobs?.filter(
    (j: any) => j.status === 'COMPLETED' && new Date(j.created_at) >= monthStart
  ).length || 0

  // F. Most searched category by region (group by city & category)
  const regionStats: Record<string, Record<number, number>> = {}
  if (jobs) {
    jobs.forEach((j: any) => {
      const city = j.city || 'Bilinmeyen'
      const catId = j.category_id
      if (!regionStats[city]) regionStats[city] = {}
      regionStats[city][catId] = (regionStats[city][catId] || 0) + 1
    });
  }

  // Find the top category for each city
  const topRegionCategories: Record<string, { categoryId: number; count: number }> = {}
  Object.entries(regionStats).forEach(([city, cats]) => {
    let topCatId = -1
    let maxCount = 0
    Object.entries(cats).forEach(([catIdStr, count]) => {
      if (count > maxCount) {
        maxCount = count
        topCatId = parseInt(catIdStr)
      }
    });
    if (topCatId !== -1) {
      topRegionCategories[city] = { categoryId: topCatId, count: maxCount }
    }
  });

  const data = {
    totalPros,
    pendingPros: pendingProsCount,
    activeJobs: activeJobsCount,
    totalProposals: proposalsCount || 0,
    purchasedTokens: purchasedTokensSum,
    revenue: revenueSum,
    completedJobsThisMonth,
    topRegionCategories
  }

  // Save/Upsert report in db
  await supabaseInstance
    .from('system_stats_reports')
    .upsert({
      report_type: 'admin_dashboard_metrics',
      data: data,
      calculated_at: new Date().toISOString()
    }, { onConflict: 'report_type' })

  return data
}

