'use server';

import { createClient } from '@/lib/supabase/server';
import { logger } from '@/lib/logger';
import { revalidatePath } from 'next/cache';

export async function getUnreadNotifications() {
  try {
    const supabase = await createClient();
    const { data: { user }, error: authError } = await supabase.auth.getUser();

    if (authError || !user) {
      return { error: 'Not authenticated', data: null };
    }

    const { data, error } = await supabase
      .from('notifications')
      .select('*')
      .eq('user_id', user.id)
      .eq('is_read', false)
      .order('created_at', { ascending: false })
      .limit(20);

    if (error) {
      logger.error(error, { extra: { message: "Failed to fetch notifications", userId: user.id } })
      return { error: 'FAILED_TO_FETCH_NOTIFICATIONS', data: null };
    }

    return { error: null, data };
  } catch (err: unknown) {
    const e = err as Error;
    logger.error(e, { extra: { message: 'Unexpected error in getUnreadNotifications' } });
    return { error: 'INTERNAL_ERROR', data: null };
  }
}

export async function markNotificationAsRead(notificationId: string) {
  try {
    const supabase = await createClient();
    const { data: { user }, error: authError } = await supabase.auth.getUser();

    if (authError || !user) {
      return { error: 'Not authenticated' };
    }

    const { error } = await supabase
      .from('notifications')
      .update({ is_read: true })
      .eq('id', notificationId)
      .eq('user_id', user.id);

    if (error) {
      logger.error(error, { extra: { message: "Failed to mark notification as read", userId: user.id, notificationId } })
      return { error: 'FAILED_TO_MARK_READ' };
    }

    return { success: true };
  } catch (err: unknown) {
    const e = err as Error;
    logger.error(e, { extra: { message: 'Unexpected error in markNotificationAsRead', notificationId } });
    return { error: 'INTERNAL_ERROR' };
  }
}

export async function markAllAsRead() {
  try {
    const supabase = await createClient();
    const { data: { user }, error: authError } = await supabase.auth.getUser();

    if (authError || !user) {
      return { error: 'Not authenticated' };
    }

    const { error } = await supabase
      .from('notifications')
      .update({ is_read: true })
      .eq('user_id', user.id)
      .eq('is_read', false);

    if (error) {
      logger.error(error, { extra: { message: "Failed to mark all notifications as read", userId: user.id } })
      return { error: 'FAILED_TO_MARK_ALL_READ' };
    }

    return { success: true };
  } catch (err: unknown) {
    const e = err as Error;
    logger.error(e, { extra: { message: 'Unexpected error in markAllAsRead' } });
    return { error: 'INTERNAL_ERROR' };
  }
}

export async function createNotification(userId: string, title: string, body: string, link: string | null = null) {
  try {
    const supabase = await createClient();
    
    // This is an internal action usually called by other server actions (e.g. after approval)
    const { error } = await supabase
      .from('notifications')
      .insert({
        user_id: userId,
        title,
        body,
        link
      });

    if (error) {
      logger.error(error, { extra: { message: "Failed to create notification", userId, title } });
      return { error: 'FAILED_TO_CREATE_NOTIFICATION' };
    }

    return { success: true };
  } catch (err: unknown) {
    const e = err as Error;
    logger.error(e, { extra: { message: 'Unexpected error in createNotification', userId, title } });
    return { error: 'INTERNAL_ERROR' };
  }
}
