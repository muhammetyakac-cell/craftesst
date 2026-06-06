'use server'

import { withAdminAction } from './utils'
import { createClient } from '@/lib/supabase/server'

export async function getAdminStatsReport() {
  return withAdminAction('getAdminStatsReport', async (supabase) => {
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
  })
}

// Internal helper to calculate metrics (also called by Cron)
export async function calculateAndSaveStats(supabaseInstance: any) {
  // A. Professionals stats
  const { data: pros } = await supabaseInstance
    .from('professionals')
    .select('is_active, status')

  const totalPros = pros?.length || 0
  const pendingProsCount = pros?.filter((p: any) => !p.is_active && p.status === 'PENDING').length || 0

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
