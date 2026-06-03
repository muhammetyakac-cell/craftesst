'use server'

import { createClient } from '@/lib/supabase/server'
import { revalidatePath } from 'next/cache'
import { sendProposalAcceptedEmail } from '@/lib/mail'

export async function acceptProposal(proposalId: number, jobId: string) {
  const supabase = await createClient()

  const { data: { user } } = await supabase.auth.getUser()
  if (!user) throw new Error('UNAUTHORIZED')

  // Verify the job request belongs to the current user (customer)
  const { data: job } = await supabase
    .from('job_requests')
    .select('id, user_id')
    .eq('id', jobId)
    .single()

  if (!job || job.user_id !== user.id) {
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
  const { error: jobError } = await supabase
    .from('job_requests')
    .update({ status: 'IN_PROGRESS' })
    .eq('id', jobId)

  if (jobError) return { error: 'FAILED_TO_UPDATE_JOB_STATUS: ' + jobError.message }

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

  const professionalsObj: any = Array.isArray(proposalData?.professionals)
    ? proposalData.professionals[0]
    : proposalData?.professionals

  const proProfilesObj: any = Array.isArray(professionalsObj?.profiles)
    ? professionalsObj.profiles[0]
    : professionalsObj?.profiles

  const jobRequestsObj: any = Array.isArray(proposalData?.job_requests)
    ? proposalData.job_requests[0]
    : proposalData?.job_requests

  const custProfilesObj: any = Array.isArray(jobRequestsObj?.profiles)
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
    } catch (mailErr) {
      console.error("Failed to send accept notification email:", mailErr)
    }
  }

  revalidatePath(`/jobs/${jobId}`)
  return { success: true }
}

export async function rejectProposal(proposalId: number, jobId: string) {
  const supabase = await createClient()

  const { data: { user } } = await supabase.auth.getUser()
  if (!user) throw new Error('UNAUTHORIZED')

  // Verify the job request belongs to the current user (customer)
  const { data: job } = await supabase
    .from('job_requests')
    .select('id, user_id')
    .eq('id', jobId)
    .single()

  if (!job || job.user_id !== user.id) {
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
}
