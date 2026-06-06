import { describe, it, expect, vi, beforeEach } from 'vitest'
import { uploadPortfolioImage } from './portfolio'
import { mockSupabaseClient } from '../../../tests/mocks/supabase'

vi.mock('next/cache', () => ({
  revalidatePath: vi.fn(),
}))

describe('Portfolio Actions', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('returns error if not authenticated', async () => {
    mockSupabaseClient.auth.getUser.mockResolvedValueOnce({ data: { user: null }, error: { message: 'Auth error' } })
    
    const result = await uploadPortfolioImage('http://image.jpg')
    expect(result).toEqual({ error: 'Not authenticated' })
  })

  it('returns error if professional profile not found', async () => {
    mockSupabaseClient.auth.getUser.mockResolvedValueOnce({ data: { user: { id: '123' } }, error: null })
    mockSupabaseClient.single.mockResolvedValueOnce({ data: null, error: { message: 'Not found' } })
    
    const result = await uploadPortfolioImage('http://image.jpg')
    expect(result).toEqual({ error: 'Professional profile not found' })
  })

  it('succeeds and calls revalidatePath', async () => {
    const { revalidatePath } = await import('next/cache')
    
    mockSupabaseClient.auth.getUser.mockResolvedValueOnce({ data: { user: { id: '123' } }, error: null })
    // Mock the .single() for professional fetch
    mockSupabaseClient.single.mockResolvedValueOnce({ data: { id: 'pro-456' }, error: null })
    // Mock the insert for portfolio
    mockSupabaseClient.insert.mockResolvedValueOnce({ error: null })
    
    const result = await uploadPortfolioImage('http://image.jpg', 'desc', 100)
    
    expect(result.error).toBeUndefined()
    expect(revalidatePath).toHaveBeenCalledWith('/[locale]/(shared)/settings', 'layout')
    expect(revalidatePath).toHaveBeenCalledWith('/[locale]/(shared)/profile/[slug]', 'page')
  })
})
