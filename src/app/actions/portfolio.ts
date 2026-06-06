'use server';

import { createClient } from '@/lib/supabase/server';
import { revalidatePath } from 'next/cache';
import { logger } from '@/lib/logger';

export async function uploadPortfolioImage(imageUrl: string, description: string = '', budget?: number) {
  const supabase = await createClient();
  const { data: { user }, error: authError } = await supabase.auth.getUser();

  if (authError || !user) {
    return { error: 'Not authenticated' };
  }

  // Get professional ID
  const { data: professional, error: proError } = await supabase
    .from('professionals')
    .select('id')
    .eq('user_id', user.id)
    .single();

  if (proError || !professional) {
    return { error: 'Professional profile not found' };
  }

  const { error } = await supabase
    .from('professional_portfolios')
    .insert({
      professional_id: professional.id,
      image_url: imageUrl,
      description,
      budget_eur: budget || null,
    });

  if (error) {
    logger.error(error, { extra: { message: 'Portfolio insert failed', professionalId: professional.id } })
    return { error: 'PORTFOLIO_INSERT_FAILED', details: error.message };
  }

  revalidatePath('/[locale]/(shared)/settings', 'layout');
  revalidatePath('/[locale]/(shared)/profile/[slug]', 'page');
  return { success: true };
}

export async function deletePortfolioImage(portfolioId: string) {
  const supabase = await createClient();
  const { data: { user }, error: authError } = await supabase.auth.getUser();

  if (authError || !user) {
    return { error: 'Not authenticated' };
  }

  // Get professional ID
  const { data: professional, error: proError } = await supabase
    .from('professionals')
    .select('id')
    .eq('user_id', user.id)
    .single();

  if (proError || !professional) {
    return { error: 'Professional profile not found' };
  }

  const { error } = await supabase
    .from('professional_portfolios')
    .delete()
    .eq('id', portfolioId)
    .eq('professional_id', professional.id); // extra safety check

  if (error) {
    logger.error(error, { extra: { message: 'Portfolio delete failed', professionalId: professional.id, portfolioId } })
    return { error: 'PORTFOLIO_DELETE_FAILED', details: error.message };
  }

  revalidatePath('/[locale]/(shared)/settings', 'layout');
  revalidatePath('/[locale]/(shared)/profile/[slug]', 'page');
  return { success: true };
}
