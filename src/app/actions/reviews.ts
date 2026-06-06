'use server'

import { createClient } from '@/lib/supabase/server'
import { revalidatePath } from 'next/cache'
import { logger } from '@/lib/logger'

export async function completeJobAndLeaveReview({
  jobId,
  professionalId,
  rating,
  comment,
}: {
  jobId: string
  professionalId: string
  rating: number
  comment: string
}) {
  try {
    const supabase = await createClient()

  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: 'UNAUTHORIZED' }

  // Verify the job request belongs to the current user (customer) and is IN_PROGRESS
  const { data: job } = await supabase
    .from('job_requests')
    .select('id, user_id, status')
    .eq('id', jobId)
    .single()

  if (!job || job.user_id !== user.id) {
    return { error: 'UNAUTHORIZED_JOB_OWNER' }
  }

  if (job.status !== 'IN_PROGRESS') {
    return { error: 'JOB_NOT_IN_PROGRESS' }
  }

  // 1. Update job request status to COMPLETED
  const { error: jobError } = await supabase
    .from('job_requests')
    .update({ status: 'COMPLETED' })
    .eq('id', jobId)

  if (jobError) {
    logger.error(jobError, { extra: { message: 'Failed to complete job', jobId } })
    return { error: 'FAILED_TO_COMPLETE_JOB' }
  }

  // 2. Call the postgres RPC function submit_review_and_update_stats to insert review and update professional avg_rating atomically
  const { error: reviewError } = await supabase.rpc('submit_review_and_update_stats', {
    p_job_request_id: jobId,
    p_reviewer_id: user.id,
    p_professional_id: professionalId,
    p_rating: rating,
    p_comment: comment,
  })

  if (reviewError) {
    logger.error(reviewError, { extra: { message: 'Failed to submit review', jobId, professionalId } })
    return { error: 'FAILED_TO_SUBMIT_REVIEW' }
  }

  revalidatePath(`/jobs/${jobId}`)
  return { success: true }
  } catch (err: unknown) {
    const e = err as Error
    logger.error(e, { extra: { message: 'Unexpected error in completeJobAndLeaveReview', jobId } })
    return { error: 'INTERNAL_ERROR' }
  }
}
