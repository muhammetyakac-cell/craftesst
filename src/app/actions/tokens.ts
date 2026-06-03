'use server'

import { createClient } from '@/lib/supabase/server'
import { revalidatePath } from 'next/cache'
import { sendNewProposalEmail } from '@/lib/mail'

export async function spendTokenToUnlock(jobRequestId: string) {
  const supabase = await createClient()

  const { data: { user } } = await supabase.auth.getUser()
  if (!user) throw new Error('UNAUTHORIZED')

  // Ustanın profilini ve bakiyesini al
  const { data: professional } = await supabase
    .from('professionals')
    .select('id, token_balance, is_active')
    .eq('user_id', user.id)
    .single()

  if (!professional?.is_active) return { error: 'PROFESSIONAL_NOT_ACTIVE' }

  // İş kategorisinin token maliyetini al
  const { data: job } = await supabase
    .from('job_requests')
    .select('*, service_categories(token_cost)')
    .eq('id', jobRequestId)
    .single()

  if (!job || job.status !== 'OPEN') return { error: 'JOB_NOT_AVAILABLE' }

  const tokenCost = job.service_categories?.token_cost || 1

  // Bakiye kontrolü
  if (professional.token_balance < tokenCost) return { error: 'INSUFFICIENT_TOKENS' }

  // Daha önce açıldı mı?
  const { data: existingProposal } = await supabase
    .from('proposals')
    .select('contact_unlocked')
    .eq('job_request_id', jobRequestId)
    .eq('professional_id', professional.id)
    .single()

  if (existingProposal?.contact_unlocked) {
    return { alreadyUnlocked: true }
  }

  // Atomik işlem: Supabase RPC ile
  const { error } = await supabase.rpc('spend_token_and_unlock', {
    p_professional_id: professional.id,
    p_job_request_id: jobRequestId,
  })

  if (error) return { error: 'TRANSACTION_FAILED: ' + error.message }

  revalidatePath(`/feed/${jobRequestId}`)
  return { success: true }
}

export async function submitOrUpdateProposal({
  jobRequestId,
  message,
  estimatedPrice,
  estimatedDays,
  attachments,
}: {
  jobRequestId: string
  message: string
  estimatedPrice: number
  estimatedDays: number
  attachments?: string[]
}) {
  const supabase = await createClient()

  const { data: { user } } = await supabase.auth.getUser()
  if (!user) throw new Error('UNAUTHORIZED')

  // Find professional ID
  const { data: professional } = await supabase
    .from('professionals')
    .select('id, is_active, display_name')
    .eq('user_id', user.id)
    .single()

  if (!professional) return { error: 'PROFESSIONAL_NOT_FOUND' }
  if (!professional.is_active) return { error: 'PROFESSIONAL_NOT_ACTIVE' }

  // Check if there is already an unlocked proposal (meaning they paid the token and can bid)
  const { data: proposal } = await supabase
    .from('proposals')
    .select('id, contact_unlocked, message')
    .eq('job_request_id', jobRequestId)
    .eq('professional_id', professional.id)
    .single()

  if (!proposal) return { error: 'PROPOSAL_NOT_INITIALIZED' }
  if (!proposal.contact_unlocked) return { error: 'CONTACT_NOT_UNLOCKED' }

  const isFirstSubmission = !proposal.message

  // Update proposal details
  const { error } = await supabase
    .from('proposals')
    .update({
      message,
      estimated_price: estimatedPrice,
      estimated_days: estimatedDays,
      status: 'PENDING', // reset to pending if it was rejected or withdrawn
      attachments: attachments || [],
    })
    .eq('id', proposal.id)

  if (error) return { error: 'FAILED_TO_SUBMIT_PROPOSAL: ' + error.message }

  // Send email if first submission
  if (isFirstSubmission) {
    const { data: job } = await supabase
      .from('job_requests')
      .select('title, profiles(email)')
      .eq('id', jobRequestId)
      .single()

    const profilesObj: any = Array.isArray(job?.profiles)
      ? job.profiles[0]
      : job?.profiles

    if (job && profilesObj?.email) {
      try {
        await sendNewProposalEmail(
          profilesObj.email,
          job.title,
          professional.display_name,
          estimatedPrice
        )
      } catch (mailErr) {
        console.error("Failed to send proposal email:", mailErr)
      }
    }
  }

  revalidatePath(`/feed/${jobRequestId}`)
  return { success: true }
}
