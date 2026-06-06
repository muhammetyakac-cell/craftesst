'use server'

import { revalidatePath } from 'next/cache'
import { withAdminAction } from './utils'
import { createClient } from '@/lib/supabase/server'

export async function adjustProfessionalTokens(
  professionalId: string,
  amount: number,
  reason: string,
  txType: 'GIFT' | 'PURCHASE' | 'SPEND' | 'EXPIRE'
) {
  return withAdminAction('adjustProfessionalTokens', async (supabase) => {
    const { error: txError } = await supabase.rpc('give_tokens_to_professional', {
      p_professional_id: professionalId,
      p_amount: amount,
      p_package_name: reason || 'manual_adjustment',
      p_type: txType,
      p_expires_at: null
    })

    if (txError) return { success: false, error: txError.message }

    revalidatePath('/admin/professionals')
    revalidatePath('/admin/tokens')
    revalidatePath(`/admin/professionals/${professionalId}`)
    return { success: true }
  })
}

export async function getCampaignSettings() {
  try {
    const supabase = await createClient()
    const { data, error } = await supabase
      .from('campaign_settings')
      .select('*')
      .eq('id', 1)
      .single()

    if (error) return { success: false, error: error.message }
    return { success: true, settings: data }
  } catch (error: any) {
    return { success: false, error: error.message }
  }
}

export async function updateCampaignSettings(
  weeklyGiftEnabled: boolean,
  monthlyGiftEnabled: boolean
) {
  return withAdminAction('updateCampaignSettings', async (supabase) => {
    const { error } = await supabase
      .from('campaign_settings')
      .update({
        weekly_gift_enabled: weeklyGiftEnabled,
        monthly_gift_enabled: monthlyGiftEnabled,
        updated_at: new Date().toISOString()
      })
      .eq('id', 1)

    if (error) return { success: false, error: error.message }

    revalidatePath('/admin/tokens')
    return { success: true }
  })
}
