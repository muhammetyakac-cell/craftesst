import { describe, it, expect, vi, beforeEach } from 'vitest'
import { spendTokenToUnlock, submitOrUpdateProposal } from './tokens'
import { mockSupabaseClient } from '../../../tests/mocks/supabase'

vi.mock('next/cache', () => ({
  revalidatePath: vi.fn(),
}))

vi.mock('@/lib/mail', () => ({
  sendNewProposalEmail: vi.fn(),
}))

describe('tokens.ts Server Actions', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  describe('spendTokenToUnlock', () => {
    it('returns UNAUTHORIZED if user is not logged in', async () => {
      mockSupabaseClient.auth.getUser.mockResolvedValueOnce({ data: { user: null } })
      
      const res = await spendTokenToUnlock('job-123')
      expect(res).toEqual({ error: 'UNAUTHORIZED' })
    })

    it('returns PROFESSIONAL_NOT_ACTIVE if professional is inactive', async () => {
      mockSupabaseClient.auth.getUser.mockResolvedValueOnce({ data: { user: { id: 'u-1' } } })
      mockSupabaseClient.single.mockResolvedValueOnce({ data: { is_active: false } }) // professional query

      const res = await spendTokenToUnlock('job-123')
      expect(res).toEqual({ error: 'PROFESSIONAL_NOT_ACTIVE' })
    })

    it('returns JOB_NOT_AVAILABLE if job is missing or not OPEN', async () => {
      mockSupabaseClient.auth.getUser.mockResolvedValueOnce({ data: { user: { id: 'u-1' } } })
      mockSupabaseClient.single.mockResolvedValueOnce({ data: { id: 'pro-1', is_active: true } })
      mockSupabaseClient.single.mockResolvedValueOnce({ data: { status: 'CLOSED' } }) // job query

      const res = await spendTokenToUnlock('job-123')
      expect(res).toEqual({ error: 'JOB_NOT_AVAILABLE' })
    })

    it('returns INSUFFICIENT_TOKENS if balance < cost', async () => {
      mockSupabaseClient.auth.getUser.mockResolvedValueOnce({ data: { user: { id: 'u-1' } } })
      mockSupabaseClient.single.mockResolvedValueOnce({ data: { id: 'pro-1', is_active: true, token_balance: 0 } })
      mockSupabaseClient.single.mockResolvedValueOnce({ data: { status: 'OPEN', service_categories: { token_cost: 2 } } })

      const res = await spendTokenToUnlock('job-123')
      expect(res).toEqual({ error: 'INSUFFICIENT_TOKENS' })
    })

    it('returns alreadyUnlocked if proposal already unlocked', async () => {
      mockSupabaseClient.auth.getUser.mockResolvedValueOnce({ data: { user: { id: 'u-1' } } })
      mockSupabaseClient.single.mockResolvedValueOnce({ data: { id: 'pro-1', is_active: true, token_balance: 5 } })
      mockSupabaseClient.single.mockResolvedValueOnce({ data: { status: 'OPEN', service_categories: { token_cost: 1 } } })
      mockSupabaseClient.single.mockResolvedValueOnce({ data: { contact_unlocked: true } }) // existing proposal

      const res = await spendTokenToUnlock('job-123')
      expect(res).toEqual({ alreadyUnlocked: true })
    })

    it('deducts token, unlocks proposal, and revalidates path on success', async () => {
      const { revalidatePath } = await import('next/cache')

      mockSupabaseClient.auth.getUser.mockResolvedValueOnce({ data: { user: { id: 'u-1' } } })
      mockSupabaseClient.single.mockResolvedValueOnce({ data: { id: 'pro-1', is_active: true, token_balance: 5 } })
      mockSupabaseClient.single.mockResolvedValueOnce({ data: { status: 'OPEN', service_categories: { token_cost: 1 } } })
      mockSupabaseClient.single.mockResolvedValueOnce({ data: null }) // no existing proposal unlocked
      
      mockSupabaseClient.rpc.mockResolvedValueOnce({ error: null })

      const res = await spendTokenToUnlock('job-123')
      
      expect(mockSupabaseClient.rpc).toHaveBeenCalledWith('spend_token_and_unlock', {
        p_professional_id: 'pro-1',
        p_job_request_id: 'job-123'
      })
      expect(revalidatePath).toHaveBeenCalledWith('/feed/job-123')
      expect(res).toEqual({ success: true })
    })
  })

  describe('submitOrUpdateProposal', () => {
    it('returns error if contact not unlocked', async () => {
      mockSupabaseClient.auth.getUser.mockResolvedValueOnce({ data: { user: { id: 'u-1' } } })
      mockSupabaseClient.single.mockResolvedValueOnce({ data: { id: 'pro-1', is_active: true } }) // professional
      mockSupabaseClient.single.mockResolvedValueOnce({ data: { id: 'prop-1', contact_unlocked: false } }) // proposal

      const res = await submitOrUpdateProposal({
        jobRequestId: 'job-1',
        message: 'hello',
        estimatedPrice: 100,
        estimatedDays: 2
      })

      expect(res).toEqual({ error: 'CONTACT_NOT_UNLOCKED' })
    })

    it('succeeds and calls sendNewProposalEmail on first submission', async () => {
      const { sendNewProposalEmail } = await import('@/lib/mail')
      
      mockSupabaseClient.auth.getUser.mockResolvedValueOnce({ data: { user: { id: 'u-1' } } })
      mockSupabaseClient.single.mockResolvedValueOnce({ data: { id: 'pro-1', is_active: true, display_name: 'Super Pro' } })
      mockSupabaseClient.single.mockResolvedValueOnce({ data: { id: 'prop-1', contact_unlocked: true, message: null } })
      
      mockSupabaseClient.single.mockResolvedValueOnce({ data: { title: 'Fix sink', profiles: { email: 'customer@example.com' } } }) // job email fetch

      const res = await submitOrUpdateProposal({
        jobRequestId: 'job-1',
        message: 'hello',
        estimatedPrice: 100,
        estimatedDays: 2
      })

      expect(mockSupabaseClient.update).toHaveBeenCalled()
      expect(sendNewProposalEmail).toHaveBeenCalledWith('customer@example.com', 'Fix sink', 'Super Pro', 100)
      expect(res).toEqual({ success: true })
    })
  })
})
