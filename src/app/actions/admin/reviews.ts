'use server'

import { revalidatePath } from 'next/cache'
import { withAdminAction } from './utils'

export async function deleteReview(reviewId: number) {
  return withAdminAction('deleteReview', async (supabase) => {
    // 1. Get the professional_id before deleting
    const { data: review } = await supabase
      .from('reviews')
      .select('professional_id')
      .eq('id', reviewId)
      .single()

    if (!review) return { success: false, error: 'REVIEW_NOT_FOUND' }

    const proId = review.professional_id

    // 2. Delete the review
    const { error: deleteError } = await supabase
      .from('reviews')
      .delete()
      .eq('id', reviewId)

    if (deleteError) return { success: false, error: deleteError.message }

    // 3. Recalculate stats for the professional
    const { data: reviews } = await supabase
      .from('reviews')
      .select('rating')
      .eq('professional_id', proId)

    const count = reviews?.length || 0
    const avg = count > 0 
      ? parseFloat((reviews!.reduce((acc: any, curr: any) => acc + curr.rating, 0) / count).toFixed(2)) 
      : null

    // 4. Update professional stats
    const { error: proError } = await supabase
      .from('professionals')
      .update({
        avg_rating: avg,
        total_reviews: count
      })
      .eq('id', proId)

    if (proError) return { success: false, error: proError.message }

    revalidatePath('/admin/reviews')
    revalidatePath(`/admin/professionals/${proId}`)
    return { success: true }
  })
}
