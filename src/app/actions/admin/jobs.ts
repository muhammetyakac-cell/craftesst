'use server'

import { revalidatePath } from 'next/cache'
import { withAdminAction } from './utils'

export async function updateJobStatus(
  jobId: string,
  status: 'OPEN' | 'IN_PROGRESS' | 'COMPLETED' | 'CANCELLED' | 'EXPIRED'
) {
  return withAdminAction('updateJobStatus', async (supabase) => {
    const { error } = await supabase
      .from('job_requests')
      .update({ status })
      .eq('id', jobId)

    if (error) return { success: false, error: error.message }

    revalidatePath('/admin/jobs')
    revalidatePath('/jobs')
    revalidatePath(`/jobs/${jobId}`)
    return { success: true }
  })
}

export async function deleteJobRequest(jobId: string) {
  return withAdminAction('deleteJobRequest', async (supabase) => {
    const { error } = await supabase
      .from('job_requests')
      .delete()
      .eq('id', jobId)

    if (error) return { success: false, error: error.message }

    revalidatePath('/admin/jobs')
    revalidatePath('/jobs')
    return { success: true }
  })
}
