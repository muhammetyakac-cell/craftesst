'use server'

import { revalidatePath } from 'next/cache'
import { withAdminAction } from './utils'

export async function createCategory({
  slug,
  nameNL,
  nameFR,
  nameEN,
  tokenCost,
  icon,
}: {
  slug: string
  nameNL: string
  nameFR: string
  nameEN: string
  tokenCost: number
  icon?: string
}) {
  return withAdminAction('createCategory', async (supabase) => {
    const { error } = await supabase
      .from('service_categories')
      .insert({
        slug,
        name_nl: nameNL,
        name_fr: nameFR,
        name_en: nameEN,
        token_cost: tokenCost,
        icon: icon || 'Wrench',
        is_active: true
      })

    if (error) return { success: false, error: error.message }

    revalidatePath('/admin/categories')
    return { success: true }
  })
}

export async function updateCategory(
  id: number,
  {
    nameNL,
    nameFR,
    nameEN,
    tokenCost,
    icon,
    isActive,
  }: {
    nameNL: string
    nameFR: string
    nameEN: string
    tokenCost: number
    icon?: string
    isActive: boolean
  }
) {
  return withAdminAction('updateCategory', async (supabase) => {
    const { error } = await supabase
      .from('service_categories')
      .update({
        name_nl: nameNL,
        name_fr: nameFR,
        name_en: nameEN,
        token_cost: tokenCost,
        icon: icon || 'Wrench',
        is_active: isActive
      })
      .eq('id', id)

    if (error) return { success: false, error: error.message }

    revalidatePath('/admin/categories')
    return { success: true }
  })
}
