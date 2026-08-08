import React from 'react';
import type { User, NotificationItem } from '../types';
import { AppStore } from '../utils/storage';
import { Bell, X, Check, CheckCircle2, ShieldCheck, Edit3, AlertTriangle } from 'lucide-react';

interface NotificationDrawerProps {
  isOpen: boolean;
  currentUser: User;
  onClose: () => void;
  onSelectPlace?: (placeId: string) => void;
}

export const NotificationDrawer: React.FC<NotificationDrawerProps> = ({
  isOpen,
  currentUser,
  onClose,
  onSelectPlace,
}) => {
  if (!isOpen) return null;

  const notifications = AppStore.getNotifications().filter(
    (n) => n.user_id === currentUser.id
  );
  const unreadCount = notifications.filter((n) => !n.is_read).length;

  const getIcon = (type: NotificationItem['type']) => {
    switch (type) {
      case 'verification_approved':
        return <ShieldCheck size={18} className="text-blue-400" />;
      case 'place_approved':
        return <CheckCircle2 size={18} className="text-emerald-400" />;
      case 'edit_approved':
        return <Edit3 size={18} className="text-amber-400" />;
      case 'report_resolved':
        return <AlertTriangle size={18} className="text-purple-400" />;
      default:
        return <Bell size={18} className="text-slate-400" />;
    }
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div
        className="modal-content p-6 text-left max-h-[85vh] flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex justify-between items-center pb-4 border-b border-white/10">
          <div className="flex items-center gap-2">
            <Bell size={20} className="text-amber-400" />
            <h3 className="text-xl font-bold text-white">Notifications</h3>
            {unreadCount > 0 && (
              <span className="px-2 py-0.5 rounded-full text-xs font-extrabold bg-amber-500 text-black">
                {unreadCount} new
              </span>
            )}
          </div>

          <div className="flex items-center gap-2">
            {unreadCount > 0 && (
              <button
                onClick={() => AppStore.markAllNotificationsRead(currentUser.id)}
                className="text-xs text-amber-400 hover:underline font-semibold"
              >
                Mark all read
              </button>
            )}
            <button onClick={onClose} className="p-1 text-gray-400 hover:text-white">
              <X size={20} />
            </button>
          </div>
        </div>

        <div className="py-4 overflow-y-auto flex-1 space-y-3">
          {notifications.length === 0 ? (
            <div className="text-center py-12 text-slate-500">
              <Bell size={36} className="mx-auto mb-2 opacity-40" />
              <p className="text-sm">No notifications yet.</p>
            </div>
          ) : (
            notifications.map((n) => (
              <div
                key={n.id}
                onClick={() => {
                  AppStore.markNotificationRead(n.id);
                  if (n.related_place_id && onSelectPlace) {
                    onSelectPlace(n.related_place_id);
                    onClose();
                  }
                }}
                className={`p-3.5 rounded-xl border transition-all cursor-pointer ${
                  !n.is_read
                    ? 'bg-amber-500/10 border-amber-500/30'
                    : 'bg-slate-800/40 border-white/5 opacity-80'
                }`}
              >
                <div className="flex items-start gap-3">
                  <div className="p-2 rounded-lg bg-slate-900 border border-white/10 flex-shrink-0">
                    {getIcon(n.type)}
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-2 mb-1">
                      <h4 className="font-bold text-xs text-white truncate">{n.title}</h4>
                      <span className="text-[10px] text-slate-400 flex-shrink-0">
                        {new Date(n.created_at).toLocaleTimeString([], {
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                      </span>
                    </div>

                    <p className="text-xs text-slate-300 leading-snug">{n.body}</p>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};
