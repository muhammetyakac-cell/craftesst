'use server'

import { createClient } from '@/lib/supabase/server'
import { revalidatePath } from 'next/cache'

export async function updateCustomerProfile(data: { full_name: string; phone?: string }) {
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
    console.error('Customer profile update error:', error)
    return { error: 'Profil güncellenemedi.' }
  }

  revalidatePath('/[locale]/(customer)/customer-profile', 'page')
  return { success: true }
}

export async function updateProfessionalProfile(data: {
  display_name: string
  bio: string
  phone: string
  city: string
  postal_code: string
}) {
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
    console.error('Professional profile update error:', error)
    return { error: 'Profil güncellenemedi.' }
  }

  revalidatePath('/[locale]/(professional)/pro-profile', 'page')
  return { success: true }
}
