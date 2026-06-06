import { describe, it, expect, vi, beforeEach } from 'vitest'
import { withdrawProposal, acceptProposal } from './proposals'
import { mockSupabaseClient } from '../../../tests/mocks/supabase'

vi.mock('next/cache', () => ({
  revalidatePath: vi.fn(),
}))

vi.mock('@/lib/mail', () => ({
  sendProposalAcceptedEmail: vi.fn(),
}))

describe('proposals.ts Server Actions', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  describe('withdrawProposal', () => {
    it('returns error if UNAUTHORIZED', async () => {
      mockSupabaseClient.auth.getUser.mockResolvedValueOnce({ data: { user: null } })
      
      const res = await withdrawProposal(1)
      expect(res).toEqual({ error: 'UNAUTHORIZED' })
    })

    it('returns CANNOT_WITHDRAW if status is not PENDING', async () => {
      mockSupabaseClient.auth.getUser.mockResolvedValueOnce({ data: { user: { id: 'u-1' } } })
      mockSupabaseClient.single.mockResolvedValueOnce({ data: { id: 'pro-1' } }) // professional
      mockSupabaseClient.single.mockResolvedValueOnce({ data: { id: 1, status: 'ACCEPTED', job_request_id: 'job-1' } }) // proposal
      
      const res = await withdrawProposal(1)
      expect(res).toEqual({ error: 'CANNOT_WITHDRAW' })
    })

    it('updates status to WITHDRAWN and revalidates paths', async () => {
      const { revalidatePath } = await import('next/cache')
      
      mockSupabaseClient.auth.getUser.mockResolvedValueOnce({ data: { user: { id: 'u-1' } } })
      mockSupabaseClient.single.mockResolvedValueOnce({ data: { id: 'pro-1' } }) // professional
      mockSupabaseClient.single.mockResolvedValueOnce({ data: { id: 1, status: 'PENDING', job_request_id: 'job-1' } }) // proposal
      
      const res = await withdrawProposal(1)
      
      expect(mockSupabaseClient.update).toHaveBeenCalled()
      expect(revalidatePath).toHaveBeenCalledWith('/proposals')
      expect(revalidatePath).toHaveBeenCalledWith('/feed/job-1')
      expect(res).toEqual({ success: true })
    })
  })

  describe('acceptProposal', () => {
    it('returns UNAUTHORIZED_JOB_OWNER if job doesn\'t belong to user', async () => {
      mockSupabaseClient.auth.getUser.mockResolvedValueOnce({ data: { user: { id: 'u-1' } } })
      mockSupabaseClient.single.mockResolvedValueOnce({ data: { id: 'job-1', user_id: 'u-2' } }) // job owner mismatch

      const res = await acceptProposal(1, 'job-1')
      expect(res).toEqual({ error: 'UNAUTHORIZED_JOB_OWNER' })
    })

    it('updates statuses, sends email, and returns success', async () => {
      const { sendProposalAcceptedEmail } = await import('@/lib/mail')
      
      mockSupabaseClient.auth.getUser.mockResolvedValueOnce({ data: { user: { id: 'u-1' } } })
      mockSupabaseClient.single.mockResolvedValueOnce({ data: { id: 'job-1', user_id: 'u-1', title: 'Need Plumber' } }) // job
      
      // Update accepted proposal, reject others, update job
      // These updates are chained but we just verify they don't return an error
      mockSupabaseClient.single.mockResolvedValueOnce({ 
        data: { 
          professionals: { 
            profiles: { email: 'pro@example.com' } 
          },
          job_requests: {
            title: 'Need Plumber',
            profiles: { full_name: 'Custo Mer', email: 'cust@example.com' }
          }
        } 
      }) // fetched proposal data for email

      const res = await acceptProposal(1, 'job-1')
      
      expect(mockSupabaseClient.update).toHaveBeenCalledTimes(3) // Accept proposal, reject others, update job to IN_PROGRESS
      expect(sendProposalAcceptedEmail).toHaveBeenCalledWith({
        email: 'pro@example.com',
        jobTitle: 'Need Plumber',
        customerName: 'Custo Mer',
        customerPhone: 'E-posta üzerinden ulaşabilirsiniz',
        customerEmail: 'cust@example.com',
      })
      expect(res).toEqual({ success: true })
    })
  })
})
