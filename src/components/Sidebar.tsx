'use client';
import { usePathname, useRouter } from 'next/navigation';
import { useAppStore } from '@/lib/store';
import { useEffect, useState } from 'react';

const NAV_ITEMS = [
  { href: '/dashboard', icon: '⊞', label: 'Dashboard' },
  { href: '/turbine', icon: '🌬️', label: 'Turbine Detail' },
  { href: '/maintenance', icon: '🔧', label: 'Maintenance' },
  { href: '/reports', icon: '📊', label: 'Reports' },
  { href: '/notifications', icon: '🔔', label: 'Notifications', badge: true },
  { href: '/settings', icon: '⚙️', label: 'Settings' },
];

export default function Sidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const { currentUser, logout, notifications, darkMode, toggleDarkMode } = useAppStore();
  const unread = notifications.filter(n => !n.read).length;
  const [collapsed, setCollapsed] = useState(false);

  const handleNav = (href: string) => router.push(href);
  const handleLogout = () => { logout(); router.push('/'); };

  return (
    <aside className={`sidebar ${collapsed ? 'sidebar-collapsed' : ''}`} style={{ transition: 'width 0.3s ease' }}>
      {/* Logo */}
      <div className="sidebar-logo">
        <div className="logo-icon">🌬️</div>
        {!collapsed && (
          <div>
            <div className="logo-text">WindCore</div>
            <div className="logo-sub">IoT Monitor v2.0</div>
          </div>
        )}
      </div>

      {/* Main Nav */}
      <div className="nav-section">
        {!collapsed && <div className="nav-section-label">Navigation</div>}
        {NAV_ITEMS.map(item => (
          <div key={item.href}
            className={`nav-item ${pathname.startsWith(item.href) ? 'active' : ''}`}
            onClick={() => handleNav(item.href)}
            title={collapsed ? item.label : ''}>
            <span className="nav-icon">{item.icon}</span>
            {!collapsed && <span>{item.label}</span>}
            {!collapsed && item.badge && unread > 0 && (
              <span className="nav-badge">{unread}</span>
            )}
            {collapsed && item.badge && unread > 0 && (
              <span style={{ position: 'absolute', top: '6px', right: '6px', width: '8px', height: '8px', background: 'var(--danger)', borderRadius: '50%' }} />
            )}
          </div>
        ))}
      </div>

      {/* Turbines */}
      <div className="nav-section" style={{ marginTop: '0.5rem' }}>
        {!collapsed && <div className="nav-section-label">Turbines</div>}
        {[
          { id: 'turbine-a', label: 'Turbine A', icon: '🟢' },
          { id: 'turbine-b', label: 'Turbine B', icon: '🟡' },
          { id: 'turbine-c', label: 'Turbine C', icon: '🔴' },
        ].map(t => (
          <div key={t.id} className="nav-item"
            onClick={() => { useAppStore.getState().selectTurbine(t.id); router.push('/turbine'); }}
            title={collapsed ? t.label : ''}>
            <span className="nav-icon">{t.icon}</span>
            {!collapsed && <span style={{ fontSize: '0.82rem' }}>{t.label}</span>}
          </div>
        ))}
      </div>

      {/* Footer */}
      <div className="sidebar-footer">
        {/* Dark mode toggle */}
        <div className="nav-item" onClick={toggleDarkMode} style={{ marginBottom: '0.5rem' }} title={collapsed ? 'Toggle Theme' : ''}>
          <span className="nav-icon">{darkMode ? '☀️' : '🌙'}</span>
          {!collapsed && <span>{darkMode ? 'Light Mode' : 'Dark Mode'}</span>}
        </div>
        {/* Collapse toggle */}
        <div className="nav-item" onClick={() => setCollapsed(!collapsed)} style={{ marginBottom: '0.75rem' }} title="">
          <span className="nav-icon">{collapsed ? '→' : '←'}</span>
          {!collapsed && <span>Collapse</span>}
        </div>
        {/* User info */}
        {currentUser && (
          <div className="user-info">
            <div className="user-avatar">{currentUser.avatar}</div>
            {!collapsed && (
              <div style={{ flex: 1, minWidth: 0 }}>
                <div className="user-name" style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{currentUser.name}</div>
                <div className="user-role">{currentUser.role}</div>
              </div>
            )}
            {!collapsed && (
              <button onClick={handleLogout} title="Logout"
                style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)', fontSize: '1rem', padding: '4px' }}>
                ⬡
              </button>
            )}
          </div>
        )}
      </div>
    </aside>
  );
}
