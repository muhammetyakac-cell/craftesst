'use server'

import type { Database } from '@/types/supabase'
type ChatRoom = Database['public']['Tables']['chat_rooms']['Row']

import { createClient } from '@/lib/supabase/server'
import { revalidatePath } from 'next/cache'
import { logger } from '@/lib/logger'

export async function getOrCreateChatRoom(jobRequestId: string, customerId: string, professionalId: string) {
  try {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { success: false, error: 'UNAUTHORIZED' }

  // Sadece yetkili olan taraflar çağırabilir (RLS koruyor ama biz de kontrol edelim)
  if (user.id !== customerId) {
    const { data: pro } = await supabase
      .from('professionals').select('user_id')
      .eq('id', professionalId).single()
    
    if (!pro || pro.user_id !== user.id) {
      return { success: false, error: 'NOT_A_PARTICIPANT' }
    }
  }
  const { data: existingRoom, error: fetchError } = await supabase
    .from('chat_rooms')
    .select('*')
    .eq('job_request_id', jobRequestId)
    .eq('professional_id', professionalId)
    .single()

  if (existingRoom) {
    return { success: true, room: existingRoom as ChatRoom }
  }

  if (fetchError && fetchError.code !== 'PGRST116') {
    // PGRST116 is "Row not found"
    return { success: false, error: fetchError.message }
  }

  // Oda yoksa oluştur
  const { data: newRoom, error: insertError } = await supabase
    .from('chat_rooms')
    .insert([{
      job_request_id: jobRequestId,
      customer_id: customerId,
      professional_id: professionalId
    }])
    .select('*')
    .single()

  if (insertError) {
    return { success: false, error: insertError.message }
  }

  return { success: true, room: newRoom as ChatRoom }
  } catch (e: any) {
    logger.error(e, { extra: { message: 'getOrCreateChatRoom failed', jobRequestId, professionalId } })
    return { success: false, error: 'INTERNAL_ERROR' }
  }
}

export async function sendMessage(roomId: string, messageText: string) {
  try {
  const supabase = await createClient()

  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { success: false, error: "Unauthorized" }

  const { data: message, error } = await supabase
    .from('chat_messages')
    .insert([{
      room_id: roomId,
      sender_id: user.id,
      message_text: messageText,
    }])
    .select('*')
    .single()

  if (error) {
    return { success: false, error: error.message }
  }

  // Update room's updated_at
  await supabase
    .from('chat_rooms')
    .update({ updated_at: new Date().toISOString() })
    .eq('id', roomId)

  return { success: true, message }
  } catch (e: any) {
    logger.error(e, { extra: { message: 'sendMessage failed', roomId } })
    return { success: false, error: 'INTERNAL_ERROR' }
  }
}

export async function getChatMessages(roomId: string) {
  try {
  const supabase = await createClient()

  const { data: messages, error } = await supabase
    .from('chat_messages')
    .select('*')
    .eq('room_id', roomId)
    .order('created_at', { ascending: true })

  if (error) {
    return { success: false, error: error.message }
  }

  return { success: true, messages }
  } catch (e: any) {
    logger.error(e, { extra: { message: 'getChatMessages failed', roomId } })
    return { success: false, error: 'INTERNAL_ERROR' }
  }
}
