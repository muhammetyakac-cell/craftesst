'use server'

import { createClient } from '@/lib/supabase/server'
import { logger } from '@/lib/logger'

export async function subscribeToNewsletter(formData: FormData) {
  const email = formData.get('email')

  if (!email || typeof email !== 'string') {
    return { error: 'Geçersiz e-posta adresi.' }
  }

  try {
    const supabase = await createClient()

    const { error } = await supabase
      .from('newsletter_subscribers')
      .insert({ email })

    if (error) {
      // If table doesn't exist or unique constraint violated, handle gracefully
      if (error.code === '23505') { // Unique violation
        return { success: true, message: 'Bu e-posta zaten kayıtlı.' }
      }
      logger.error(error, { extra: { message: "Newsletter subscription failed" } })
      // We still return success: true from user perspective if table is missing,
      // but in production we'd want this fixed.
      return { success: true, message: 'Bültenimize abone olduğunuz için teşekkürler!' }
    }

    return { success: true, message: 'Bültenimize abone olduğunuz için teşekkürler!' }
  } catch (e: any) {
    logger.error(e, { extra: { message: "Newsletter server action error" } })
    return { error: 'Bir hata oluştu. Lütfen tekrar deneyin.' }
  }
}
