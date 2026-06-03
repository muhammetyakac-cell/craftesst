import { NextRequest, NextResponse } from 'next/server'
import { createAdminClient } from '@/lib/supabase/admin'

export const dynamic = 'force-dynamic'

export async function GET(request: NextRequest) {
  return handleCron(request)
}

export async function POST(request: NextRequest) {
  return handleCron(request)
}

async function handleCron(request: NextRequest) {
  // 1. Authenticate secret
  const cronSecret = process.env.CRON_SECRET
  const authHeader = request.headers.get('authorization')
  const querySecret = request.nextUrl.searchParams.get('secret')

  const isAuth =
    (authHeader === `Bearer ${cronSecret}`) ||
    (request.headers.get('x-cron-secret') === cronSecret) ||
    (querySecret === cronSecret)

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
      // Check weekly gift campaign status
      const { data: settings, error: settingsError } = await supabase
        .from('campaign_settings')
        .select('weekly_gift_enabled, weekly_gift_amount')
        .eq('id', 1)
        .single()

      if (settingsError) {
        return NextResponse.json({ error: 'Failed to fetch campaign settings', details: settingsError.message }, { status: 500 })
      }

      if (!settings || !settings.weekly_gift_enabled) {
        return NextResponse.json({ message: 'Weekly token gift campaign is currently disabled' })
      }

      // Fetch active professionals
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

      const giftAmount = settings.weekly_gift_amount || 3
      const results = []
      for (const pro of pros) {
        const newBalance = pro.token_balance + giftAmount

        // Update professional balance
        const { error: updateError } = await supabase
          .from('professionals')
          .update({ token_balance: newBalance })
          .eq('id', pro.id)

        if (updateError) {
          results.push({ id: pro.id, status: 'failed', error: updateError.message })
          continue
        }

        // Insert transaction log
        const { error: txError } = await supabase
          .from('token_transactions')
          .insert({
            professional_id: pro.id,
            type: 'GIFT',
            amount: giftAmount,
            balance_before: pro.token_balance,
            balance_after: newBalance,
            package_name: 'Weekly campaign gift'
          })

        if (txError) {
          results.push({ id: pro.id, status: 'partial_success', error: 'Balance updated but transaction log failed: ' + txError.message })
        } else {
          results.push({ id: pro.id, status: 'success' })
        }
      }

      const failedCount = results.filter(r => r.status === 'failed').length
      const successCount = results.filter(r => r.status === 'success' || r.status === 'partial_success').length

      return NextResponse.json({
        message: 'Weekly token distribution completed',
        total: pros.length,
        successCount,
        failedCount,
        details: results
      })

    } else if (task === 'distribute-monthly-tokens') {
      // Check monthly gift campaign status
      const { data: settings, error: settingsError } = await supabase
        .from('campaign_settings')
        .select('monthly_gift_enabled, monthly_gift_amount')
        .eq('id', 1)
        .single()

      if (settingsError) {
        return NextResponse.json({ error: 'Failed to fetch campaign settings', details: settingsError.message }, { status: 500 })
      }

      if (!settings || !settings.monthly_gift_enabled) {
        return NextResponse.json({ message: 'Monthly token gift campaign is currently disabled' })
      }

      // Fetch active professionals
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

      const giftAmount = settings.monthly_gift_amount || 10
      const results = []
      for (const pro of pros) {
        const newBalance = pro.token_balance + giftAmount

        // Update professional balance
        const { error: updateError } = await supabase
          .from('professionals')
          .update({ token_balance: newBalance })
          .eq('id', pro.id)

        if (updateError) {
          results.push({ id: pro.id, status: 'failed', error: updateError.message })
          continue
        }

        // Insert transaction log
        const { error: txError } = await supabase
          .from('token_transactions')
          .insert({
            professional_id: pro.id,
            type: 'GIFT',
            amount: giftAmount,
            balance_before: pro.token_balance,
            balance_after: newBalance,
            package_name: 'Monthly campaign gift'
          })

        if (txError) {
          results.push({ id: pro.id, status: 'partial_success', error: 'Balance updated but transaction log failed: ' + txError.message })
        } else {
          results.push({ id: pro.id, status: 'success' })
        }
      }

      const failedCount = results.filter(r => r.status === 'failed').length
      const successCount = results.filter(r => r.status === 'success' || r.status === 'partial_success').length

      return NextResponse.json({
        message: 'Monthly token distribution completed',
        total: pros.length,
        successCount,
        failedCount,
        details: results
      })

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
            const profilesObj: any = Array.isArray(job.profiles) ? job.profiles[0] : job.profiles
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
          const profilesObj: any = Array.isArray(pro.profiles) ? pro.profiles[0] : pro.profiles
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
      const { calculateAndSaveStats } = await import('@/app/actions/admin')
      const stats = await calculateAndSaveStats(supabase)
      
      return NextResponse.json({
        message: 'Admin dashboard statistics calculated and saved successfully',
        calculatedAt: new Date().toISOString(),
        stats
      })

    } else {
      return NextResponse.json({ error: `Unknown task: ${task}` }, { status: 400 })
    }
  } catch (err: any) {
    return NextResponse.json({ error: 'Internal Server Error', message: err.message }, { status: 500 })
  }
}
