'use server'

import { createClient } from '@/lib/supabase/server'
import { revalidatePath } from 'next/cache'
import { logger } from '@/lib/logger'

export async function updateCustomerProfile(data: { full_name: string; phone?: string }) {
  try {
    const supabase = await createClient()

    const { data: { user } } = await supabase.auth.getUser()
    if (!user) {
      return { error: 'Not authenticated' }
    }

    const { error } = await supabase
      .from('profiles')
      .update({ 
        full_name: data.full_name,
        phone: data.phone 
      })
      .eq('id', user.id)

    if (error) {
      logger.error(error, { extra: { message: 'Customer profile update error' } })
      return { error: error.message }
    }

    revalidatePath('/[locale]/(customer)/customer-profile', 'page')
    return { success: true }
  } catch (err: unknown) {
    const e = err as Error
    logger.error(e, { extra: { message: 'Unexpected error in updateCustomerProfile' } })
    return { error: 'INTERNAL_ERROR' }
  }
}

export async function updateProfessionalProfile(data: {
  display_name: string
  bio: string
  phone: string
  city: string
  postal_code: string
}) {
  try {
    const supabase = await createClient()

    const { data: { user } } = await supabase.auth.getUser()
    if (!user) {
      return { error: 'Not authenticated' }
    }

    const { error } = await supabase
      .from('professionals')
      .update({
        display_name: data.display_name,
        bio: data.bio,
        phone: data.phone,
        city: data.city,
        postal_code: data.postal_code,
      })
      .eq('user_id', user.id)

    if (error) {
      logger.error(error, { extra: { message: 'Professional profile update error' } })
      return { error: error.message }
    }

    revalidatePath('/[locale]/(professional)/pro-profile', 'page')
    return { success: true }
  } catch (err: unknown) {
    const e = err as Error
    logger.error(e, { extra: { message: 'Unexpected error in updateProfessionalProfile' } })
    return { error: 'INTERNAL_ERROR' }
  }
}
