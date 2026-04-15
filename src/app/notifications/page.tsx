'use client';
import AppLayout from '@/components/AppLayout';
import { useAppStore } from '@/lib/store';

const TYPE_CONFIG: Record<string, { icon: string; color: string; bg: string }> = {
  critical: { icon: '🚨', color: 'var(--danger)', bg: 'rgba(255,77,109,0.08)' },
  fault:    { icon: '⚠️', color: '#ff9f1c', bg: 'rgba(255,159,28,0.08)' },
  warning:  { icon: '⚡', color: 'var(--warning)', bg: 'rgba(255,183,3,0.08)' },
  info:     { icon: 'ℹ️', color: 'var(--secondary)', bg: 'rgba(0,153,255,0.08)' },
  maintenance:{ icon: '🔧', color: 'var(--primary)', bg: 'rgba(0,212,170,0.08)' },
};

function timeAgo(ts: number) {
  const diff = Date.now() - ts;
  const m = Math.floor(diff / 60000);
  if (m < 1) return 'Just now';
  if (m < 60) return `${m}m ago`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h}h ago`;
  return `${Math.floor(h / 24)}d ago`;
}

export default function NotificationsPage() {
  const { notifications, markNotificationRead, markAllRead, clearNotifications, turbines, settings } = useAppStore();
  const unread = notifications.filter(n => !n.read).length;

  const getTurbineName = (id: string) => turbines.find(t => t.id === id)?.name || 'System';

  const ALERT_CHANNELS = [
    { icon: '📱', label: 'SMS Alerts', key: 'smsEnabled' as const, desc: 'Text message to registered phone' },
    { icon: '📧', label: 'Email Alerts', key: 'emailEnabled' as const, desc: 'Email to registered address' },
    { icon: '🔔', label: 'In-App Alerts', key: 'inAppEnabled' as const, desc: 'Dashboard notification center' },
  ];

  return (
    <AppLayout title="Notification Center" subtitle="Alerts, system messages, and maintenance updates">
      {/* Header row */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem', flexWrap: 'wrap', gap: '0.75rem' }}>
        <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center' }}>
          <h2 style={{ fontSize: '1.1rem', fontWeight: 700, color: 'var(--text-primary)' }}>
            All Notifications
            {unread > 0 && <span style={{ marginLeft: '0.5rem', background: 'var(--danger)', color: '#fff', fontSize: '0.7rem', fontWeight: 800, padding: '2px 8px', borderRadius: '10px' }}>{unread} unread</span>}
          </h2>
        </div>
        <div style={{ display: 'flex', gap: '0.75rem' }}>
          <button className="btn btn-ghost" style={{ fontSize: '0.8rem', padding: '0.5rem 1rem' }} onClick={markAllRead}>✅ Mark All Read</button>
          <button className="btn btn-ghost" style={{ fontSize: '0.8rem', padding: '0.5rem 1rem', color: 'var(--danger)', borderColor: 'rgba(255,77,109,0.3)' }} onClick={clearNotifications}>🗑️ Clear All</button>
        </div>
      </div>

      {/* Alert type legend */}
      <div style={{ display: 'flex', gap: '0.75rem', marginBottom: '1.5rem', flexWrap: 'wrap' }}>
        {Object.entries(TYPE_CONFIG).map(([type, cfg]) => (
          <div key={type} style={{ display: 'flex', alignItems: 'center', gap: '5px', fontSize: '0.72rem', color: cfg.color, background: cfg.bg, padding: '3px 10px', borderRadius: '20px', border: `1px solid ${cfg.color}33` }}>
            {cfg.icon} {type.charAt(0).toUpperCase() + type.slice(1)}
          </div>
        ))}
      </div>

      {/* Notification Items */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
        {notifications.length === 0 && (
          <div style={{ textAlign: 'center', padding: '4rem', color: 'var(--text-muted)' }}>
            <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>🔔</div>
            <div style={{ fontSize: '1rem', fontWeight: 600 }}>No notifications</div>
            <div style={{ fontSize: '0.8rem', marginTop: '0.5rem' }}>You're all caught up!</div>
          </div>
        )}
        {notifications.map(n => {
          const cfg = TYPE_CONFIG[n.type] || TYPE_CONFIG.info;
          return (
            <div key={n.id}
              className={`notif-item ${!n.read ? 'unread' : ''}`}
              style={{ borderColor: !n.read ? `${cfg.color}44` : undefined }}
              onClick={() => markNotificationRead(n.id)}>
              {/* Colored dot */}
              <div style={{ width: '10px', height: '10px', borderRadius: '50%', background: n.read ? 'var(--text-muted)' : cfg.color, flexShrink: 0, marginTop: '5px', boxShadow: !n.read ? `0 0 8px ${cfg.color}` : 'none' }} />
              {/* Icon */}
              <div style={{ width: '42px', height: '42px', borderRadius: '12px', background: cfg.bg, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.3rem', flexShrink: 0, border: `1px solid ${cfg.color}33` }}>
                {cfg.icon}
              </div>
              {/* Content */}
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '0.5rem' }}>
                  <div style={{ fontWeight: 700, fontSize: '0.88rem', color: n.read ? 'var(--text-secondary)' : 'var(--text-primary)' }}>{n.title}</div>
                  <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)', whiteSpace: 'nowrap', flexShrink: 0 }}>{timeAgo(n.timestamp)}</div>
                </div>
                <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginTop: '3px', lineHeight: 1.5 }}>{n.message}</div>
                <div style={{ display: 'flex', gap: '0.5rem', marginTop: '0.5rem', flexWrap: 'wrap', alignItems: 'center' }}>
                  {n.turbineId && (
                    <span style={{ fontSize: '0.68rem', fontWeight: 600, padding: '2px 8px', borderRadius: '10px', background: 'rgba(0,212,170,0.1)', color: 'var(--primary)', border: '1px solid rgba(0,212,170,0.2)' }}>
                      {getTurbineName(n.turbineId)}
                    </span>
                  )}
                  <span style={{ fontSize: '0.68rem', padding: '2px 8px', borderRadius: '10px', background: `${cfg.color}18`, color: cfg.color, border: `1px solid ${cfg.color}33` }}>
                    {n.type}
                  </span>
                  {!n.read && <span style={{ fontSize: '0.65rem', fontWeight: 700, color: 'var(--primary)', marginLeft: 'auto' }}>● UNREAD</span>}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* SMS / Email Alert Settings Preview */}
      <div style={{ marginTop: '2rem' }}>
        <div className="section-title" style={{ marginBottom: '1rem' }}>📡 Alert Channel Status</div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: '1rem' }}>
          {ALERT_CHANNELS.map(ch => {
            const enabled = settings[ch.key];
            return (
              <div key={ch.key} className="glass-card" style={{ padding: '1.25rem', border: `1px solid ${enabled ? 'rgba(0,212,170,0.2)' : 'var(--border)'}` }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
                  <div style={{ fontSize: '1.3rem' }}>{ch.icon}</div>
                  <div style={{ width: '10px', height: '10px', borderRadius: '50%', background: enabled ? 'var(--success)' : 'var(--text-muted)', boxShadow: enabled ? '0 0 8px var(--success)' : 'none' }} />
                </div>
                <div style={{ fontWeight: 700, fontSize: '0.88rem', color: 'var(--text-primary)' }}>{ch.label}</div>
                <div style={{ fontSize: '0.72rem', color: 'var(--text-secondary)', marginTop: '3px' }}>{ch.desc}</div>
                <div style={{ fontSize: '0.72rem', fontWeight: 700, color: enabled ? 'var(--success)' : 'var(--text-muted)', marginTop: '0.5rem' }}>{enabled ? '✅ Active' : '❌ Disabled'}</div>
              </div>
            );
          })}
        </div>
      </div>
    </AppLayout>
  );
}
