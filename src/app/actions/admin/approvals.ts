'use server'

import { revalidatePath } from 'next/cache'
import { logger } from '@/lib/logger'
import { sendProfessionalApprovedEmail } from '@/lib/mail'
import { singular } from '@/lib/supabase/normalize'
import { withAdminAction } from './utils'

export async function approveProfessional(professionalId: string) {
  return withAdminAction('approveProfessional', async (supabase) => {
    const { error: updateError } = await supabase
      .from('professionals')
      .update({ is_active: true })
      .eq('id', professionalId)

    if (updateError) return { success: false, error: updateError.message }

    const { error: tokenError } = await supabase.rpc('give_tokens_to_professional', {
      p_professional_id: professionalId,
      p_amount: 3,
      p_package_name: 'welcome_gift',
      p_type: 'GIFT',
      p_expires_at: new Date(Date.now() + 90 * 24 * 60 * 60 * 1000).toISOString()
    })

    if (tokenError) return { success: false, error: tokenError.message }

    const { data: proDetails } = await supabase
      .from('professionals')
      .select('display_name, profiles(email)')
      .eq('id', professionalId)
      .single()

    const profilesObj = singular(proDetails?.profiles)

    if (proDetails && profilesObj?.email) {
      try {
        await sendProfessionalApprovedEmail(profilesObj.email, proDetails.display_name)
      } catch (mailErr: any) {
        logger.error("Failed to send approval email", { extra: { mailErr, proId: professionalId } })
      }
    }

    revalidatePath('/admin/professionals')
    return { success: true }
  })
}

export async function rejectProfessional(professionalId: string, reason: string) {
  return withAdminAction('rejectProfessional', async (supabase) => {
    logger.info("Professional rejected", { extra: { professionalId, reason } })
    const { error: deleteError } = await supabase
      .from('professionals')
      .delete()
      .eq('id', professionalId)

    if (deleteError) return { success: false, error: deleteError.message }

    revalidatePath('/admin/professionals')
    return { success: true }
  })
}

export async function verifyProfessionalField(
  professionalId: string,
  field: 'kbo_verified' | 'btw_verified' | 'id_verified' | 'insurance_verified',
  status: boolean
) {
  return withAdminAction('verifyProfessionalField', async (supabase) => {
    const { error } = await supabase
      .from('professionals')
      .update({ [field]: status } as any)
      .eq('id', professionalId)

    if (error) return { success: false, error: error.message }

    revalidatePath('/admin/professionals')
    revalidatePath(`/admin/professionals/${professionalId}`)
    return { success: true }
  })
}

export async function updateProfessionalActiveState(
  professionalId: string,
  isActive: boolean
) {
  return withAdminAction('updateProfessionalActiveState', async (supabase) => {
    const { error } = await supabase
      .from('professionals')
      .update({ is_active: isActive })
      .eq('id', professionalId)

    if (error) return { success: false, error: error.message }

    revalidatePath('/admin/professionals')
    revalidatePath(`/admin/professionals/${professionalId}`)
    return { success: true }
  })
}
