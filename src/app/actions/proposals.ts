'use server'

import { createClient } from '@/lib/supabase/server'
import { revalidatePath } from 'next/cache'
import { logger } from '@/lib/logger'
import { sendProposalAcceptedEmail } from '@/lib/mail'

export async function withdrawProposal(proposalId: number) {
  try {
    const supabase = await createClient()

    const { data: { user }, error: userError } = await supabase.auth.getUser()
    if (!user || userError) return { error: 'UNAUTHORIZED' }

    const { data: professional, error: profError } = await supabase
      .from('professionals')
      .select('id')
      .eq('user_id', user.id)
      .single()

    if (!professional || profError) {
      return { error: 'PROFESSIONAL_NOT_FOUND' }
    }

    const { data: proposal, error: propError } = await supabase
      .from('proposals')
      .select('id, status, job_request_id')
      .eq('id', proposalId)
      .eq('professional_id', professional.id)
      .single()

    if (!proposal || propError) {
      return { error: 'PROPOSAL_NOT_FOUND' }
    }

    if (proposal.status !== 'PENDING') {
      return { error: 'CANNOT_WITHDRAW' }
    }

    const { error } = await supabase
      .from('proposals')
      .update({ status: 'WITHDRAWN' })
      .eq('id', proposalId)
      .eq('professional_id', professional.id)

    if (error) {
      return { error: 'FAILED_TO_WITHDRAW: ' + error.message }
    }

    revalidatePath('/proposals')
    revalidatePath(`/feed/${proposal.job_request_id}`)
    return { success: true }
  } catch (e: any) {
    logger.error(e, { extra: { message: "Error in withdrawProposal" } })
    return { error: 'UNEXPECTED_ERROR', details: e.message }
  }
}

export async function acceptProposal(proposalId: number, jobId: string) {
  try {
    const supabase = await createClient()

    const { data: { user }, error: userError } = await supabase.auth.getUser()
    if (!user || userError) return { error: 'UNAUTHORIZED' }

    // Verify the job request belongs to the current user (customer)
    const { data: job, error: jobError } = await supabase
      .from('job_requests')
      .select('id, user_id')
      .eq('id', jobId)
      .single()

    if (!job || job.user_id !== user.id || jobError) {
      return { error: 'UNAUTHORIZED_JOB_OWNER' }
    }

    // Accept the proposal
    const { error: proposalError } = await supabase
      .from('proposals')
      .update({ status: 'ACCEPTED' })
      .eq('id', proposalId)
      .eq('job_request_id', jobId)

    if (proposalError) return { error: 'FAILED_TO_ACCEPT_PROPOSAL: ' + proposalError.message }

    // Update other proposals for the same job request to REJECTED (since one is accepted)
    await supabase
      .from('proposals')
      .update({ status: 'REJECTED' })
      .eq('job_request_id', jobId)
      .neq('id', proposalId)

    // Update the job status to IN_PROGRESS
    const { error: jobUpdateError } = await supabase
      .from('job_requests')
      .update({ status: 'IN_PROGRESS' })
      .eq('id', jobId)

    if (jobUpdateError) return { error: 'FAILED_TO_UPDATE_JOB_STATUS: ' + jobUpdateError.message }

    // Usta onaylandığına dair e-posta gönder
    const { data: proposalData } = await supabase
      .from('proposals')
      .select(`
        id,
        professionals(
          display_name,
          profiles(email)
        ),
        job_requests(
          title,
          profiles(
            full_name,
            email
          )
        )
      `)
      .eq('id', proposalId)
      .single()

    const professionalsObj = Array.isArray(proposalData?.professionals)
      ? proposalData.professionals[0]
      : proposalData?.professionals

    const proProfilesObj = Array.isArray(professionalsObj?.profiles)
      ? professionalsObj.profiles[0]
      : professionalsObj?.profiles

    const jobRequestsObj = Array.isArray(proposalData?.job_requests)
      ? proposalData.job_requests[0]
      : proposalData?.job_requests

    const custProfilesObj = Array.isArray(jobRequestsObj?.profiles)
      ? jobRequestsObj.profiles[0]
      : jobRequestsObj?.profiles

    if (proProfilesObj?.email && jobRequestsObj) {
      try {
        await sendProposalAcceptedEmail({
          email: proProfilesObj.email,
          jobTitle: jobRequestsObj.title,
          customerName: custProfilesObj?.full_name || 'Müşteri',
          customerPhone: 'E-posta üzerinden ulaşabilirsiniz',
          customerEmail: custProfilesObj?.email || '',
        })
      } catch (mailErr: any) {
        logger.error(mailErr, { extra: { message: "Failed to send accept notification email", proposalId } })
      }
    }

    revalidatePath(`/jobs/${jobId}`)
    return { success: true }
  } catch (e: any) {
    logger.error(e, { extra: { message: "Error in acceptProposal" } })
    return { error: 'UNEXPECTED_ERROR', details: e.message }
  }
}

export async function rejectProposal(proposalId: number, jobId: string) {
  try {
    const supabase = await createClient()

    const { data: { user }, error: userError } = await supabase.auth.getUser()
    if (!user || userError) return { error: 'UNAUTHORIZED' }

    // Verify the job request belongs to the current user (customer)
    const { data: job, error: jobError } = await supabase
      .from('job_requests')
      .select('id, user_id')
      .eq('id', jobId)
      .single()

    if (!job || job.user_id !== user.id || jobError) {
      return { error: 'UNAUTHORIZED_JOB_OWNER' }
    }

    // Reject the proposal
    const { error } = await supabase
      .from('proposals')
      .update({ status: 'REJECTED' })
      .eq('id', proposalId)
      .eq('job_request_id', jobId)

    if (error) return { error: 'FAILED_TO_REJECT_PROPOSAL: ' + error.message }

    revalidatePath(`/jobs/${jobId}`)
    return { success: true }
  } catch (e: any) {
    logger.error(e, { extra: { message: "Error in rejectProposal" } })
    return { error: 'UNEXPECTED_ERROR', details: e.message }
  }
}
