'use server'

import { createClient } from '@/lib/supabase/server'
import { logger } from '@/lib/logger'

export async function withAdminAction<T>(
  actionName: string,
  actionFn: (supabase: any, user: any) => Promise<T>
): Promise<T | { success: false; error: string; details?: string }> {
  try {
    const supabase = await createClient()

    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return { success: false, error: 'UNAUTHORIZED' }

    const { data: profile } = await supabase
      .from('profiles')
      .select('role')
      .eq('id', user.id)
      .single()

    if (profile?.role !== 'ADMIN') return { success: false, error: 'NOT_ADMIN' }

    return await actionFn(supabase, user)
  } catch (error: any) {
    logger.error(`Failed admin action: ${actionName}`, { extra: { error: error.message, stack: error.stack } })
    return { success: false, error: 'INTERNAL_SERVER_ERROR', details: error.message }
  }
}
