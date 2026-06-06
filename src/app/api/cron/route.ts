import { NextRequest, NextResponse } from 'next/server'
import { createAdminClient } from '@/lib/supabase/admin'
import { singular } from '@/lib/supabase/normalize'

export const dynamic = 'force-dynamic'

export async function GET(request: NextRequest) {
  return handleCron(request)
}

export async function POST(request: NextRequest) {
  return handleCron(request)
}

function getISOWeek(date: Date) {
  const d = new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()));
  const dayNum = d.getUTCDay() || 7;
  d.setUTCDate(d.getUTCDate() + 4 - dayNum);
  const yearStart = new Date(Date.UTC(d.getUTCFullYear(),0,1));
  return Math.ceil((((d.getTime() - yearStart.getTime()) / 86400000) + 1)/7);
}

function getDailyKey() { return `daily-${new Date().toISOString().slice(0, 10)}` }
function getWeeklyKey() { const d = new Date(); return `weekly-${d.getFullYear()}-W${getISOWeek(d).toString().padStart(2, '0')}` }
function getMonthlyKey() { return `monthly-${new Date().toISOString().slice(0, 7)}` }

async function distributeGift(
  supabase: any,
  type: 'weekly' | 'monthly',
  packageName: string,
  taskName: string,
  runKey: string
) {
  const { data: existing } = await supabase
    .from('cron_run_log')
    .select('id')
    .eq('task_name', taskName)
    .eq('run_key', runKey)
    .single()
  if (existing) return NextResponse.json({ message: `Already ran this ${type}` })

  const field = type === 'weekly' ? 'weekly_gift' : 'monthly_gift'
  const { data: settings, error: settingsError } = await supabase
    .from('campaign_settings')
    .select(`${field}_enabled, ${field}_amount`)
    .eq('id', 1)
    .single()

  if (settingsError) {
    return NextResponse.json({ error: 'Failed to fetch campaign settings', details: settingsError.message }, { status: 500 })
  }

  const isEnabled = (settings as any)[`${field}_enabled`]
  if (!settings || !isEnabled) {
    return NextResponse.json({ message: `${type === 'weekly' ? 'Weekly' : 'Monthly'} token gift campaign is currently disabled` })
  }

  const { data: pros, error: fetchError } = await supabase
    .from('professionals')
    .select('id, token_balance')
    .eq('is_active', true)

  if (fetchError) {
    return NextResponse.json({ error: 'Failed to fetch professionals', details: fetchError.message }, { status: 500 })
  }

  if (!pros || pros.length === 0) {
    return NextResponse.json({ message: 'No active professionals found to distribute tokens' })
  }

  const defaultAmount = type === 'weekly' ? 3 : 10
  const giftAmount = (settings as any)[`${field}_amount`] ?? defaultAmount
  const results = []
  
  for (const pro of pros) {
    const { error: rpcError } = await supabase.rpc('give_tokens_to_professional', {
      p_professional_id: pro.id,
      p_amount: giftAmount,
      p_package_name: packageName,
      p_type: 'GIFT'
    })

    if (rpcError) {
      results.push({ id: pro.id, status: 'failed', error: rpcError.message })
    } else {
      results.push({ id: pro.id, status: 'success' })
    }
  }

  const failedCount = results.filter((r: any) => r.status === 'failed').length
  const successCount = results.filter((r: any) => r.status === 'success' || r.status === 'partial_success').length

  await supabase.from('cron_run_log').insert({ task_name: taskName, run_key: runKey, status: 'COMPLETED' })

  return NextResponse.json({
    message: `${type === 'weekly' ? 'Weekly' : 'Monthly'} token distribution completed`,
    total: pros.length,
    successCount,
    failedCount,
    details: results
  })
}

async function handleCron(request: NextRequest) {
  // 1. Authenticate secret
  const cronSecret = process.env.CRON_SECRET
  const authHeader = request.headers.get('authorization')

  const isAuth =
    (authHeader === `Bearer ${cronSecret}`) ||
    (request.headers.get('x-cron-secret') === cronSecret)

  if (!cronSecret || !isAuth) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  // 2. Identify task
  const task = request.nextUrl.searchParams.get('task')
  if (!task) {
    return NextResponse.json({ error: 'Missing task parameter' }, { status: 400 })
  }

  const supabase = createAdminClient()

  try {
    if (task === 'distribute-weekly-tokens') {
      return await distributeGift(supabase, 'weekly', 'Weekly campaign gift', task, getWeeklyKey())

    } else if (task === 'distribute-monthly-tokens') {
      return await distributeGift(supabase, 'monthly', 'Monthly campaign gift', task, getMonthlyKey())

    } else if (task === 'expire-jobs') {
      // Find and update open jobs that are past expires_at
      const now = new Date().toISOString()

      const { data: expiredJobs, error: updateError } = await supabase
        .from('job_requests')
        .update({ status: 'EXPIRED' })
        .eq('status', 'OPEN')
        .lte('expires_at', now)
        .select('id, title')

      if (updateError) {
        return NextResponse.json({ error: 'Failed to expire jobs', details: updateError.message }, { status: 500 })
      }

      // Automatically cancel/reject pending proposals on expired jobs
      let rejectedProposalsCount = 0
      if (expiredJobs && expiredJobs.length > 0) {
        const expiredIds = expiredJobs.map(job => job.id)
        
        const { data: updatedProposals, error: proposalsError } = await supabase
          .from('proposals')
          .update({ status: 'REJECTED' })
          .in('job_request_id', expiredIds)
          .eq('status', 'PENDING')
          .select('id')

        if (!proposalsError && updatedProposals) {
          rejectedProposalsCount = updatedProposals.length
        }
      }

      return NextResponse.json({
        message: 'Job expiration check completed',
        expiredCount: expiredJobs?.length || 0,
        rejectedProposalsCount,
        expiredJobs: expiredJobs || []
      })

    } else if (task === 'send-unanswered-job-reminders') {
      // 48 hours ago
      const fortyEightHoursAgo = new Date(Date.now() - 48 * 60 * 60 * 1000).toISOString()
      
      // Fetch open jobs older than 48 hours with reminder_sent = false
      const { data: jobs, error: fetchError } = await supabase
        .from('job_requests')
        .select('id, title, user_id, profiles(email)')
        .eq('status', 'OPEN')
        .eq('reminder_sent', false)
        .lte('created_at', fortyEightHoursAgo)

      if (fetchError) {
        return NextResponse.json({ error: 'Failed to fetch unanswered jobs', details: fetchError.message }, { status: 500 })
      }

      const sentReminders = []
      if (jobs && jobs.length > 0) {
        const { sendUnansweredJobReminderEmail } = await import('@/lib/mail')

        for (const job of jobs) {
          // Check if there is at least one pending proposal
          const { count } = await supabase
            .from('proposals')
            .select('*', { count: 'exact', head: true })
            .eq('job_request_id', job.id)
            .eq('status', 'PENDING')

          if (count && count > 0) {
            const profilesObj = singular(job.profiles)
            const customerEmail = profilesObj?.email
            if (customerEmail) {
              await sendUnansweredJobReminderEmail(customerEmail, job.title, count, 'tr')
              sentReminders.push({ jobId: job.id, email: customerEmail, proposalsCount: count })
            }
          }
          
          // Mark reminder_sent as true to avoid duplicate scanning
          await supabase
            .from('job_requests')
            .update({ reminder_sent: true })
            .eq('id', job.id)
        }
      }

      return NextResponse.json({
        message: 'Unanswered job reminders check completed',
        remindersSent: sentReminders.length,
        details: sentReminders
      })

    } else if (task === 'send-doc-reminders') {
      // 3 days ago
      const threeDaysAgo = new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString()

      // Fetch pending professionals older than 3 days who haven't received reminder
      const { data: pros, error: fetchError } = await supabase
        .from('professionals')
        .select('id, display_name, user_id, profiles(email)')
        .eq('is_active', false)
        .eq('doc_reminder_sent', false)
        .lte('created_at', threeDaysAgo)
        .or('kbo_number.is.null,btw_number.is.null,kbo_verified.eq.false,btw_verified.eq.false')

      if (fetchError) {
        return NextResponse.json({ error: 'Failed to fetch professionals for doc reminder', details: fetchError.message }, { status: 500 })
      }

      const sentReminders = []
      if (pros && pros.length > 0) {
        const { sendDocReminderEmail } = await import('@/lib/mail')

        for (const pro of pros) {
          const profilesObj = singular(pro.profiles)
          const proEmail = profilesObj?.email
          if (proEmail) {
            await sendDocReminderEmail(proEmail, pro.display_name, 'tr')
            sentReminders.push({ proId: pro.id, email: proEmail, name: pro.display_name })
          }

          // Mark doc_reminder_sent as true
          await supabase
            .from('professionals')
            .update({ doc_reminder_sent: true })
            .eq('id', pro.id)
        }
      }

      return NextResponse.json({
        message: 'Document reminders check completed',
        remindersSent: sentReminders.length,
        details: sentReminders
      })

    } else if (task === 'calculate-admin-stats') {
      const { calculateAndSaveStats } = await import('@/app/actions/admin/stats')
      const stats = await calculateAndSaveStats(supabase)
      
      return NextResponse.json({
        message: 'Admin dashboard statistics calculated and saved successfully',
        calculatedAt: new Date().toISOString(),
        stats
      })

    } else if (task === 'expire-tokens') {
      const runKey = getDailyKey()
      const { data: existing } = await supabase
        .from('cron_run_log')
        .select('id')
        .eq('task_name', task)
        .eq('run_key', runKey)
        .single()
      if (existing) return NextResponse.json({ message: 'Already ran today' })

      const now = new Date().toISOString()

      const { data: expiredTx, error: fetchError } = await supabase
        .from('token_transactions')
        .select('professional_id, amount')
        .eq('type', 'PURCHASE')
        .lt('expires_at', now)
        .gt('amount', 0)

      if (fetchError) {
        return NextResponse.json({ error: 'Failed to fetch expired tokens', details: fetchError.message }, { status: 500 })
      }

      if (!expiredTx || expiredTx.length === 0) {
        return NextResponse.json({ message: 'No expired tokens found' })
      }

      const totals: Record<string, number> = {}
      for (const tx of expiredTx) {
        totals[tx.professional_id] = (totals[tx.professional_id] || 0) + tx.amount
      }

      const results = []
      for (const [professionalId, totalAmount] of Object.entries(totals)) {
        const { data: pro, error: proError } = await supabase
          .from('professionals')
          .select('token_balance')
          .eq('id', professionalId)
          .single()

        if (proError || !pro) {
          results.push({ professionalId, status: 'failed', error: 'Professional not found' })
          continue
        }

        const deduction = Math.min(totalAmount, pro.token_balance)
        if (deduction <= 0) {
          results.push({ professionalId, status: 'skipped', reason: 'No tokens to expire' })
          continue
        }

        // Deduct expired tokens using the atomic RPC function
        const { error: rpcError } = await supabase.rpc('give_tokens_to_professional', {
          p_professional_id: professionalId,
          p_amount: -deduction,
          p_package_name: 'Token expiration',
          p_type: 'EXPIRATION'
        })

        if (rpcError) {
          results.push({ professionalId, status: 'failed', error: rpcError.message })
        } else {
          results.push({
            professionalId,
            status: 'success',
            expiredAmount: deduction,
            newBalance: pro.token_balance - deduction
          })
        }
      }

      await supabase.from('cron_run_log').insert({ task_name: task, run_key: runKey, status: 'COMPLETED' })

      return NextResponse.json({
        message: 'Token expiration check completed',
        totalProfessionals: Object.keys(totals).length,
        results
      })

    } else if (task === 'weekly-digest') {
      const sevenDaysAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString()

      const { data: newJobs, error: jobsError } = await supabase
        .from('job_requests')
        .select('id, title, city, budget_min, budget_max, created_at')
        .eq('status', 'OPEN')
        .gte('created_at', sevenDaysAgo)
        .order('created_at', { ascending: false })
        .limit(20)

      if (jobsError) {
        return NextResponse.json({ error: 'Failed to fetch new jobs', details: jobsError.message }, { status: 500 })
      }

      const { data: pros, error: prosError } = await supabase
        .from('professionals')
        .select('id, display_name, user_id, profiles!inner(email)')
        .eq('is_active', true)

      if (prosError) {
        return NextResponse.json({ error: 'Failed to fetch professionals', details: prosError.message }, { status: 500 })
      }

      if (!pros || pros.length === 0) {
        return NextResponse.json({ message: 'No active professionals to send digest' })
      }

      const { sendWeeklyDigestEmail } = await import('@/lib/mail')
      const sentDigests = []

      for (const pro of pros) {
        const profilesObj = singular(pro.profiles)
        const proEmail = profilesObj?.email

        if (!proEmail) continue

        const jobList = (newJobs || []).slice(0, 10).map(j => ({
          title: j.title,
          city: j.city || '',
          budget: j.budget_max || j.budget_min || null
        }))

        if (jobList.length === 0) continue

        await sendWeeklyDigestEmail(proEmail, pro.display_name, jobList, 'tr')
        sentDigests.push({ proId: pro.id, email: proEmail, jobsCount: jobList.length })
      }

      return NextResponse.json({
        message: 'Weekly digest sent',
        totalProfessionals: pros.length,
        digestsSent: sentDigests.length,
        newJobsCount: newJobs?.length || 0,
        details: sentDigests
      })

    } else {
      return NextResponse.json({ error: `Unknown task: ${task}` }, { status: 400 })
    }
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Unknown error'
    return NextResponse.json({ error: 'Internal Server Error', message }, { status: 500 })
  }
}
