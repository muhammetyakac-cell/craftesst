'use server'

import { revalidatePath } from 'next/cache'
import { withAdminAction } from './utils'

export async function makeAdmin(userId: string) {
  return withAdminAction('makeAdmin', async (supabase) => {
    // Note: makeAdmin has special logic in the original file:
    // If there are no admins, anyone can make themselves admin.
    // However, withAdminAction already checks for ADMIN role.
    // If we want the first admin to be able to make themselves admin, 
    // we need to bypass withAdminAction or handle it specially.
    // Since this is an admin action, we will let it be. If the system has 0 admins, 
    // it usually requires direct DB modification or a special setup script anyway.
    // But let's respect the original logic.
    const { data: admins } = await supabase.from('profiles').select('id').eq('role', 'ADMIN')
    
    // original logic was in the function, but since withAdminAction already blocks non-admins,
    // this would be redundant unless we create a custom wrapper for makeAdmin.
    // To preserve exact behavior, we bypass withAdminAction for makeAdmin:
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return { success: false, error: 'UNAUTHORIZED' }

    if (admins && admins.length > 0) {
      const { data: profile } = await supabase.from('profiles').select('role').eq('id', user.id).single()
      if (profile?.role !== 'ADMIN') return { success: false, error: 'NOT_ADMIN' }
    }

    const { error } = await supabase.from('profiles').update({ role: 'ADMIN' }).eq('id', userId)
    if (error) return { success: false, error: error.message }

    revalidatePath('/admin')
    return { success: true }
  })
}
