import React, { useEffect, useRef } from 'react';
import { Bell, CheckCheck, Package, ShieldCheck, Sparkles, Truck, X } from 'lucide-react';

const ICON_MAP = {
  passport: ShieldCheck,
  batch: Package,
  shipping: Truck,
  scheme: Sparkles,
};

export default function NotificationsPanel({
  open,
  notifications,
  onClose,
  onMarkRead,
  onMarkAllRead,
  onClearAll,
}) {
  const ref = useRef(null);
  const unreadCount = notifications.filter((n) => !n.read).length;

  useEffect(() => {
    if (!open) return;
    const onKey = (e) => {
      if (e.key === 'Escape') onClose();
    };
    const onClickOutside = (e) => {
      if (ref.current && !ref.current.contains(e.target) && !e.target.closest('.notif-trigger')) {
        onClose();
      }
    };
    window.addEventListener('keydown', onKey);
    window.addEventListener('mousedown', onClickOutside);
    return () => {
      window.removeEventListener('keydown', onKey);
      window.removeEventListener('mousedown', onClickOutside);
    };
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div className="notif-panel" ref={ref} role="dialog" aria-label="Notifications">
      <div className="notif-head">
        <div className="notif-head-title">
          <Bell size={15} />
          <h3>Notifications</h3>
          {unreadCount > 0 && <span className="notif-count-pill">{unreadCount}</span>}
        </div>
        <div className="notif-head-actions">
          {unreadCount > 0 && (
            <button type="button" className="notif-text-btn" onClick={onMarkAllRead}>
              <CheckCheck size={13} /> Mark all read
            </button>
          )}
          <button type="button" className="notif-close-btn" aria-label="Close notifications" onClick={onClose}>
            <X size={15} />
          </button>
        </div>
      </div>

      {notifications.length === 0 ? (
        <div className="notif-empty">
          <Bell size={24} strokeWidth={1.5} />
          <p>You’re all caught up.</p>
          <span>New batch drops and order updates will appear here.</span>
        </div>
      ) : (
        <>
          <div className="notif-list">
            {notifications.map((n) => {
              const Icon = ICON_MAP[n.type] || Bell;
              return (
                <button
                  key={n.id}
                  type="button"
                  className={`notif-item ${n.read ? 'read' : 'unread'}`}
                  onClick={() => onMarkRead(n.id)}
                >
                  <span className={`notif-icon ${n.type}`}>
                    <Icon size={15} />
                  </span>
                  <div className="notif-body">
                    <div className="notif-title-row">
                      <strong>{n.title}</strong>
                      {!n.read && <span className="notif-unread-dot" aria-hidden="true" />}
                    </div>
                    <p>{n.text}</p>
                    <span className="notif-time">{n.time}</span>
                  </div>
                </button>
              );
            })}
          </div>
          <div className="notif-foot">
            <button type="button" className="notif-clear-btn" onClick={onClearAll}>
              Clear all notifications
            </button>
          </div>
        </>
      )}
    </div>
  );
}
