'use client';

import { useEffect, useState } from 'react';
import { supabase } from '@/app/lib/supabase';
import { Bell, Trash2 } from 'lucide-react';

interface Notification {
  id: string;
  title: string;
  message: string;
  created_at: string;
  read: boolean;
}

export default function NotificationsPage() {
  const [loading, setLoading] = useState(true);
  const [notifications, setNotifications] = useState<Notification[]>([]);

  useEffect(() => {
    const loadNotifications = async () => {
      try {
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) return;

        const { data: member } = await supabase
          .from('family_members')
          .select('id, family_id')
          .eq('user_id', user.id)
          .single();

        if (member) {
          const { data } = await supabase
            .from('notifications')
            .select('*')
            .eq('recipient_id', member.id)
            .order('created_at', { ascending: false });

          if (data) setNotifications(data);
        }
      } finally {
        setLoading(false);
      }
    };

    loadNotifications();
  }, []);

  const handleMarkAsRead = async (id: string) => {
    try {
      await supabase
        .from('notifications')
        .update({ read: true, read_at: new Date().toISOString() })
        .eq('id', id);

      setNotifications(notifications.map(n => n.id === id ? { ...n, read: true } : n));
    } catch (error) {
      console.error('Error marking notification as read:', error);
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await supabase.from('notifications').delete().eq('id', id);
      setNotifications(notifications.filter(n => n.id !== id));
    } catch (error) {
      console.error('Error deleting notification:', error);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading notifications...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="p-4 md:p-8 max-w-4xl mx-auto">
      <div className="flex items-center gap-2 mb-8">
        <Bell className="h-8 w-8 text-blue-600" />
        <h1 className="text-3xl font-bold text-gray-900">Notifications</h1>
      </div>

      <div className="bg-white rounded-lg shadow overflow-hidden">
        <div className="divide-y divide-gray-200">
          {notifications.length === 0 ? (
            <div className="p-6 text-center text-gray-600">
              <p>No notifications yet</p>
            </div>
          ) : (
            notifications.map(notification => (
              <div
                key={notification.id}
                className={`p-6 hover:bg-gray-50 transition flex items-start justify-between ${
                  !notification.read ? 'bg-blue-50' : ''
                }`}
              >
                <div className="flex-1" onClick={() => handleMarkAsRead(notification.id)}>
                  <h3 className="font-medium text-gray-900">{notification.title}</h3>
                  <p className="text-gray-600 mt-1">{notification.message}</p>
                  <p className="text-xs text-gray-500 mt-2">
                    {new Date(notification.created_at).toLocaleString()}
                  </p>
                </div>
                <button
                  onClick={() => handleDelete(notification.id)}
                  className="ml-4 p-2 hover:bg-red-100 rounded-lg transition flex-shrink-0"
                >
                  <Trash2 className="h-5 w-5 text-red-600" />
                </button>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
