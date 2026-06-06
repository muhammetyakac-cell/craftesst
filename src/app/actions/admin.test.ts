import { describe, it, expect, vi, beforeEach } from 'vitest'
import { approveProfessional } from './admin/approvals'
import { mockSupabaseClient } from '../../../tests/mocks/supabase'

vi.mock('next/cache', () => ({
  revalidatePath: vi.fn(),
}))

vi.mock('@/lib/mail', () => ({
  sendProfessionalApprovedEmail: vi.fn(),
}))


describe('admin.ts Server Actions', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  describe('approveProfessional', () => {
    it('returns UNAUTHORIZED if not logged in', async () => {
      mockSupabaseClient.auth.getUser.mockResolvedValueOnce({ data: { user: null } })
      
      const res = await approveProfessional('pro-1')
      expect(res).toEqual({ success: false, error: 'UNAUTHORIZED' })
    })

    it('returns NOT_ADMIN if user is not ADMIN', async () => {
      mockSupabaseClient.auth.getUser.mockResolvedValueOnce({ data: { user: { id: 'u-1' } } })
      // Return a non-admin profile
      mockSupabaseClient.single.mockResolvedValueOnce({ data: { role: 'CUSTOMER' }, error: null })
      
      const res = await approveProfessional('pro-1')
      expect(res).toEqual({ success: false, error: 'NOT_ADMIN' })
    })

    it('approves professional, adds bonus tokens, and sends email', async () => {
      const { sendProfessionalApprovedEmail } = await import('@/lib/mail')
      
      mockSupabaseClient.auth.getUser.mockResolvedValueOnce({ data: { user: { id: 'u-1' } } })
      mockSupabaseClient.single.mockResolvedValueOnce({ data: { role: 'ADMIN' } }) // profile role
      
      // Fetch professional email (2nd single call)
      mockSupabaseClient.single.mockResolvedValueOnce({ data: { display_name: 'Super Pro', profiles: { email: 'pro@example.com' } } })
      
      // Transaction insert & rpc mock
      mockSupabaseClient.insert.mockResolvedValueOnce({ error: null })
      mockSupabaseClient.rpc.mockResolvedValueOnce({ error: null })

      const res = await approveProfessional('pro-1')
      
      // It should call update once (for is_active)
      expect(mockSupabaseClient.update).toHaveBeenCalledTimes(1)
      // rpc is called instead of insert and update for tokens
      expect(mockSupabaseClient.rpc).toHaveBeenCalledTimes(1)
      expect(sendProfessionalApprovedEmail).toHaveBeenCalled()
      expect(res).toEqual({ success: true })
    })
  })
})
