'use server';

import { createClient } from '@/lib/supabase/server';
import { revalidatePath } from 'next/cache';
import { logger } from '@/lib/logger';
import { createNotification } from './notifications';
import { singular } from '@/lib/supabase/normalize';

export async function uploadProfessionalDocument(documentType: string, fileUrl: string) {
  try {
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
    .from('professional_documents')
    .insert({
      professional_id: professional.id,
      document_type: documentType,
      file_url: fileUrl,
      status: 'PENDING'
    });

  if (error) {
    logger.error(error, { extra: { message: "Failed to insert document" } })
    return { error: error.message }
  }

  revalidatePath('/[locale]/(shared)/settings', 'layout');
  return { success: true };
  } catch (err: unknown) {
    const e = err as Error;
    logger.error(e, { extra: { message: 'Unexpected error in uploadProfessionalDocument' } });
    return { error: 'INTERNAL_ERROR' };
  }
}

export async function deleteProfessionalDocument(documentId: string) {
  try {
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
    .from('professional_documents')
    .delete()
    .eq('id', documentId)
    .eq('professional_id', professional.id);

  if (error) {
    logger.error(error, { extra: { message: "Failed to delete document", documentId, professionalId: professional.id } })
    return { error: error.message };
  }

  revalidatePath('/[locale]/(shared)/settings', 'layout');
  return { success: true };
  } catch (err: unknown) {
    const e = err as Error;
    logger.error(e, { extra: { message: 'Unexpected error in deleteProfessionalDocument' } });
    return { error: 'INTERNAL_ERROR' };
  }
}

// Admin Action
export async function updateDocumentStatus(documentId: string, status: 'APPROVED' | 'REJECTED', rejectionReason: string = '') {
  try {
    const supabase = await createClient();
  const { data: { user }, error: authError } = await supabase.auth.getUser();

  if (authError || !user) {
    return { error: 'Not authenticated' };
  }

  // Check admin
  const { data: profile } = await supabase
    .from('profiles')
    .select('role')
    .eq('id', user.id)
    .single();

  if (profile?.role !== 'ADMIN') {
    return { error: 'Unauthorized' };
  }

  // Update document
  const { data: doc, error: updateError } = await supabase
    .from('professional_documents')
    .update({ 
      status, 
      rejection_reason: status === 'REJECTED' ? rejectionReason : null,
      updated_at: new Date().toISOString()
    })
    .eq('id', documentId)
    .select('document_type, professional_id, professionals(user_id)')
    .single();

  if (updateError || !doc) {
    logger.error(updateError || new Error("Document not found"), { extra: { message: "Failed to update document status", documentId } })
    return { error: updateError?.message || 'Failed to update document' };
  }

  // Send notification to the professional
  const proUserId = singular(doc.professionals)?.user_id;
  if (!proUserId) return { error: 'Professional user not found' };
  const title = status === 'APPROVED' ? 'Belgeniz Onaylandı' : 'Belgeniz Reddedildi';
  const body = status === 'APPROVED' 
    ? `${doc.document_type} belgeniz başarıyla incelendi ve onaylandı.` 
    : `${doc.document_type} belgeniz reddedildi. Sebep: ${rejectionReason}`;
  
  await createNotification(proUserId, title, body, '/settings');

  revalidatePath('/[locale]/(admin)/admin/professionals/[id]', 'page');
  return { success: true };
  } catch (err: unknown) {
    const e = err as Error;
    logger.error(e, { extra: { message: 'Unexpected error in updateDocumentStatus' } });
    return { error: 'INTERNAL_ERROR' };
  }
}
