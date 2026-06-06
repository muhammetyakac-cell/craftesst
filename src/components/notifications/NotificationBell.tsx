'use client';

import { useState, useEffect } from 'react';
import { createClient } from '@/lib/supabase/client';
import { Bell, Check, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { getUnreadNotifications, markNotificationAsRead, markAllAsRead } from '@/app/actions/notifications';
import Link from 'next/link';
import { useTranslation } from '@/components/providers/I18nProvider'

export function NotificationBell({ userId }: { userId: string }) {
  const { t } = useTranslation()
  const [notifications, setNotifications] = useState<any[]>([]);
  const [isOpen, setIsOpen] = useState(false);
  const supabase = createClient();

  useEffect(() => {
    // Initial fetch
    const fetchNotifs = async () => {
      const { data, error } = await getUnreadNotifications();
      if (!error && data) {
        setNotifications(data);
      }
    };
    fetchNotifs();

    // Subscribe to realtime updates for notifications
    const channel = supabase.channel(`notifications:${userId}`)
      .on('postgres_changes', {
        event: 'INSERT',
        schema: 'public',
        table: 'notifications',
        filter: `user_id=eq.${userId}`
      }, (payload) => {
        setNotifications((prev) => [payload.new, ...prev]);
      })
      .on('postgres_changes', {
        event: 'UPDATE',
        schema: 'public',
        table: 'notifications',
        filter: `user_id=eq.${userId}`
      }, (payload) => {
        if (payload.new.is_read) {
          setNotifications((prev) => prev.filter(n => n.id !== payload.new.id));
        }
      })
      .on('postgres_changes', {
        event: 'DELETE',
        schema: 'public',
        table: 'notifications',
        filter: `user_id=eq.${userId}`
      }, (payload) => {
        setNotifications((prev) => prev.filter(n => n.id !== payload.old.id));
      })
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [userId, supabase]);

  const handleMarkAsRead = async (id: string, e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    await markNotificationAsRead(id);
    setNotifications((prev) => prev.filter(n => n.id !== id));
  };

  const handleMarkAllAsRead = async () => {
    await markAllAsRead();
    setNotifications([]);
  };

  const unreadCount = notifications.length;

  return (
    <div className="relative">
      <Button 
        variant="ghost" 
        size="icon" 
        onClick={() => setIsOpen(!isOpen)}
        className="relative"
        aria-label={t('notifications.title') || 'Bildirimler'}
      >
        <Bell className="h-5 w-5 text-muted-foreground" aria-hidden="true" />
        {unreadCount > 0 && (
          <span className="absolute top-1 right-1 h-2.5 w-2.5 bg-destructive rounded-full border-2 border-background">
            <span className="sr-only" aria-live="polite">{unreadCount} okunmamış bildirim</span>
          </span>
        )}
      </Button>

      {isOpen && (
        <div className="absolute right-0 mt-2 w-80 bg-popover rounded-xl shadow-elev-xl border border-border z-50 overflow-hidden text-popover-foreground">
          <div className="p-3 border-b border-border flex items-center justify-between bg-muted/30">
            <h3 className="font-bold text-sm text-foreground">Bildirimler</h3>
            {unreadCount > 0 && (
              <button 
                onClick={handleMarkAllAsRead}
                className="text-xs text-primary hover:text-primary/80 font-semibold flex items-center gap-1"
              >
                <Check className="h-3 w-3" /> {t('notifications.markAllRead')}
              </button>
            )}
          </div>
          
          <div className="max-h-80 overflow-y-auto">
            {unreadCount === 0 ? (
              <div className="p-6 text-center text-sm text-muted-foreground">
                <Bell className="h-8 w-8 mx-auto text-muted-foreground/30 mb-2" />
                {t('notifications.noUnread')}
              </div>
            ) : (
              <div className="divide-y divide-border/50">
                {notifications.map((notif) => {
                  const content = (
                    <div className="p-3 hover:bg-primary/5 transition-colors flex items-start gap-3 group relative cursor-pointer">
                      <div className="h-2 w-2 mt-2 rounded-full bg-primary shrink-0"></div>
                      <div className="flex-1 min-w-0 pr-6">
                        <p className="text-sm font-bold text-foreground truncate">{notif.title}</p>
                        <p className="text-xs text-muted-foreground mt-0.5 line-clamp-2">{notif.body}</p>
                        <p className="text-[10px] text-muted-foreground/70 mt-1">{new Date(notif.created_at).toLocaleString('tr-TR')}</p>
                      </div>
                      <button 
                        onClick={(e) => handleMarkAsRead(notif.id, e)}
                        className="absolute right-2 top-2 p-1.5 text-muted-foreground hover:text-primary hover:bg-primary/10 rounded-md opacity-0 group-hover:opacity-100 transition-all duration-fast"
                        title={t("notifications.markAsRead")}
                      >
                        <Check className="h-4 w-4" />
                      </button>
                    </div>
                  );

                  return notif.link ? (
                    <Link key={notif.id} href={notif.link} onClick={() => setIsOpen(false)}>
                      {content}
                    </Link>
                  ) : (
                    <div key={notif.id}>{content}</div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
