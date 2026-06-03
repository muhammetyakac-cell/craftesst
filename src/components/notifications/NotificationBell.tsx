'use client';

import { useState, useEffect } from 'react';
import { createClient } from '@/lib/supabase/client';
import { Bell, Check, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { getUnreadNotifications, markNotificationAsRead, markAllAsRead } from '@/app/actions/notifications';
import Link from 'next/link';

export function NotificationBell({ userId }: { userId: string }) {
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
      >
        <Bell className="h-5 w-5 text-gray-600" />
        {unreadCount > 0 && (
          <span className="absolute top-1 right-1 h-2.5 w-2.5 bg-red-500 rounded-full border-2 border-white"></span>
        )}
      </Button>

      {isOpen && (
        <div className="absolute right-0 mt-2 w-80 bg-white rounded-xl shadow-xl border border-gray-100 z-50 overflow-hidden">
          <div className="p-3 border-b border-gray-50 flex items-center justify-between bg-gray-50/50">
            <h3 className="font-bold text-sm text-gray-900">Bildirimler</h3>
            {unreadCount > 0 && (
              <button 
                onClick={handleMarkAllAsRead}
                className="text-xs text-blue-600 hover:text-blue-700 font-semibold flex items-center gap-1"
              >
                <Check className="h-3 w-3" /> Tümünü Okundu İşaretle
              </button>
            )}
          </div>
          
          <div className="max-h-80 overflow-y-auto">
            {unreadCount === 0 ? (
              <div className="p-6 text-center text-sm text-gray-500">
                <Bell className="h-8 w-8 mx-auto text-gray-300 mb-2" />
                Okunmamış bildiriminiz yok.
              </div>
            ) : (
              <div className="divide-y divide-gray-50">
                {notifications.map((notif) => {
                  const content = (
                    <div className="p-3 hover:bg-blue-50/50 transition-colors flex items-start gap-3 group relative cursor-pointer">
                      <div className="h-2 w-2 mt-2 rounded-full bg-blue-500 shrink-0"></div>
                      <div className="flex-1 min-w-0 pr-6">
                        <p className="text-sm font-bold text-gray-900 truncate">{notif.title}</p>
                        <p className="text-xs text-gray-600 mt-0.5 line-clamp-2">{notif.body}</p>
                        <p className="text-[10px] text-gray-400 mt-1">{new Date(notif.created_at).toLocaleString('tr-TR')}</p>
                      </div>
                      <button 
                        onClick={(e) => handleMarkAsRead(notif.id, e)}
                        className="absolute right-2 top-2 p-1.5 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-md opacity-0 group-hover:opacity-100 transition-all"
                        title="Okundu olarak işaretle"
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
