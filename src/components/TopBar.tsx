'use client';
import { useAppStore } from '@/lib/store';
import { useRouter } from 'next/navigation';

interface TopBarProps {
  title: string;
  subtitle?: string;
}

export default function TopBar({ title, subtitle }: TopBarProps) {
  const { notifications, darkMode, toggleDarkMode, logout, currentUser, turbines, selectedTurbineId, selectTurbine } = useAppStore();
  const router = useRouter();
  const unread = notifications.filter(n => !n.read).length;

  return (
    <header className="top-bar">
      <div>
        <div className="top-bar-title">{title}</div>
        {subtitle && <div className="top-bar-sub">{subtitle}</div>}
      </div>

      {/* Turbine Selector */}
      <div className="turbine-tabs" style={{ flex: 1, justifyContent: 'center', padding: '0 1rem' }}>
        {turbines.map(t => (
          <button key={t.id}
            className={`turbine-tab ${selectedTurbineId === t.id ? 'active' : ''}`}
            onClick={() => selectTurbine(t.id)}>
            <span style={{ marginRight: '5px' }}>
              {t.status === 'Normal' ? '🟢' : t.status === 'Warning' ? '🟡' : t.status === 'Shutdown' ? '🔴' : '🔵'}
            </span>
            {t.name}
          </button>
        ))}
      </div>

      <div className="top-bar-actions">
        {/* Live indicator */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.72rem', color: 'var(--success)', fontWeight: 600 }}>
          <span style={{ width: '7px', height: '7px', borderRadius: '50%', background: 'var(--success)', display: 'inline-block', animation: 'pulse-green 2s infinite' }} />
          LIVE
        </div>

        {/* Notifications */}
        <div className="icon-btn" style={{ position: 'relative' }} onClick={() => router.push('/notifications')}>
          🔔
          {unread > 0 && <span className="notif-dot" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.5rem', fontWeight: 800, color: '#fff', width: '16px', height: '16px', top: '-4px', right: '-4px' }}>{unread}</span>}
        </div>

        {/* Theme */}
        <div className="icon-btn" onClick={toggleDarkMode}>{darkMode ? '☀️' : '🌙'}</div>

        {/* User */}
        {currentUser && (
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <div style={{ width: '34px', height: '34px', background: 'linear-gradient(135deg, var(--primary), var(--secondary))', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.85rem', fontWeight: 700, color: '#0a0e1a' }}>
              {currentUser.avatar}
            </div>
          </div>
        )}
      </div>
    </header>
  );
}
