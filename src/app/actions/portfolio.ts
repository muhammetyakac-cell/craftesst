'use server';

import { createClient } from '@/lib/supabase/server';
import { revalidatePath } from 'next/cache';

export async function uploadPortfolioImage(imageUrl: string, description: string = '', budget?: number) {
  const supabase = await createClient();
  const { data: { user }, error: authError } = await supabase.auth.getUser();

  if (authError || !user) {
    throw new Error('Not authenticated');
  }

  // Get professional ID
  const { data: professional, error: proError } = await supabase
    .from('professionals')
    .select('id')
    .eq('user_id', user.id)
    .single();

  if (proError || !professional) {
    throw new Error('Professional profile not found');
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
    throw new Error('Failed to insert portfolio item');
  }

  revalidatePath('/[locale]/(shared)/settings', 'layout');
  revalidatePath('/[locale]/(shared)/profile/[slug]', 'page');
}

export async function deletePortfolioImage(portfolioId: string) {
  const supabase = await createClient();
  const { data: { user }, error: authError } = await supabase.auth.getUser();

  if (authError || !user) {
    throw new Error('Not authenticated');
  }

  // Get professional ID
  const { data: professional, error: proError } = await supabase
    .from('professionals')
    .select('id')
    .eq('user_id', user.id)
    .single();

  if (proError || !professional) {
    throw new Error('Professional profile not found');
  }

  const { error } = await supabase
    .from('professional_portfolios')
    .delete()
    .eq('id', portfolioId)
    .eq('professional_id', professional.id); // extra safety check

  if (error) {
    throw new Error('Failed to delete portfolio item');
  }

  revalidatePath('/[locale]/(shared)/settings', 'layout');
  revalidatePath('/[locale]/(shared)/profile/[slug]', 'page');
}
