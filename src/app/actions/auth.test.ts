import { describe, it, expect, vi, beforeEach } from 'vitest'
import { signOut } from './auth'
import { mockSupabaseClient } from '../../../tests/mocks/supabase'

vi.mock('next/headers', () => ({
  cookies: vi.fn().mockResolvedValue({
    delete: vi.fn(),
  }),
}))

vi.mock('next/navigation', () => ({
  redirect: vi.fn(),
}))

describe('Auth Actions', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('signOut should call supabase auth.signOut and delete cookie', async () => {
    const { redirect } = await import('next/navigation')
    const { cookies } = await import('next/headers')
    
    await signOut('tr')
    
    expect(mockSupabaseClient.auth.signOut).toHaveBeenCalled()
    const cookieStore = await cookies()
    expect(cookieStore.delete).toHaveBeenCalledWith('cm-user-role')
    expect(redirect).toHaveBeenCalledWith('/tr/login')
  })
})
