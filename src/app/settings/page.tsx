'use client';
import AppLayout from '@/components/AppLayout';
import { useAppStore } from '@/lib/store';
import { useState } from 'react';

function ToggleSwitch({ value, onChange }: { value: boolean; onChange: (v: boolean) => void }) {
  return (
    <div onClick={() => onChange(!value)} style={{
      width: '44px', height: '24px', borderRadius: '12px', cursor: 'pointer',
      background: value ? 'var(--primary)' : 'rgba(255,255,255,0.15)',
      position: 'relative', transition: 'all 0.3s ease',
      boxShadow: value ? '0 0 10px var(--primary-glow)' : 'none',
    }}>
      <div style={{
        position: 'absolute', top: '3px',
        left: value ? '23px' : '3px',
        width: '18px', height: '18px', borderRadius: '50%',
        background: '#fff', transition: 'left 0.3s ease',
        boxShadow: '0 2px 4px rgba(0,0,0,0.3)',
      }} />
    </div>
  );
}

function SettingRow({ label, description, children }: { label: string; description?: string; children: React.ReactNode }) {
  return (
    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '1rem 0', borderBottom: '1px solid var(--border)', gap: '1rem' }}>
      <div style={{ flex: 1 }}>
        <div style={{ fontSize: '0.88rem', fontWeight: 600, color: 'var(--text-primary)' }}>{label}</div>
        {description && <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', marginTop: '2px' }}>{description}</div>}
      </div>
      <div>{children}</div>
    </div>
  );
}

function NumberInput({ value, onChange, min, max, step, unit }: any) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
      <input type="number" value={value} min={min} max={max} step={step}
        onChange={e => onChange(parseFloat(e.target.value))}
        className="input-field" style={{ width: '100px', textAlign: 'right', fontFamily: 'Orbitron', fontWeight: 700 }} />
      {unit && <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', whiteSpace: 'nowrap' }}>{unit}</span>}
    </div>
  );
}

export default function SettingsPage() {
  const { settings, updateSettings, darkMode, toggleDarkMode, currentUser } = useAppStore();
  const [saved, setSaved] = useState(false);

  const handleSave = () => {
    setSaved(true);
    setTimeout(() => setSaved(false), 2500);
  };

  const isAdmin = currentUser?.role === 'admin';

  const sections = [
    {
      title: '⚡ Turbine Thresholds',
      icon: '⚡',
      items: [
        {
          label: 'RPM High Threshold', desc: 'RPM above this triggers a High RPM fault',
          control: <NumberInput value={settings.rpmHighThreshold} onChange={(v: number) => updateSettings({ rpmHighThreshold: v })} min={500} max={3000} step={50} unit="RPM" />,
        },
        {
          label: 'RPM Safe Threshold', desc: 'Normal operating RPM ceiling',
          control: <NumberInput value={settings.rpmSafeThreshold} onChange={(v: number) => updateSettings({ rpmSafeThreshold: v })} min={200} max={2000} step={50} unit="RPM" />,
        },
        {
          label: 'Vibration Limit', desc: 'Vibration in g — above this triggers bearing/blade fault',
          control: <NumberInput value={settings.vibrationLimit} onChange={(v: number) => updateSettings({ vibrationLimit: v })} min={0.1} max={1.0} step={0.05} unit="g" />,
        },
        {
          label: 'Cooldown Time', desc: 'Wait time before restart after shutdown',
          control: <NumberInput value={settings.cooldownTime} onChange={(v: number) => updateSettings({ cooldownTime: v })} min={5} max={300} step={5} unit="sec" />,
        },
        {
          label: 'Max Retries', desc: 'Maximum restart attempts before permanent fault lock',
          control: <NumberInput value={settings.maxRetries} onChange={(v: number) => updateSettings({ maxRetries: v })} min={1} max={10} step={1} unit="retries" />,
        },
      ],
    },
    {
      title: '📡 Alert Channels',
      icon: '📡',
      items: [
        {
          label: 'SMS Alerts', desc: 'Send text message alerts for critical events',
          control: <ToggleSwitch value={settings.smsEnabled} onChange={v => updateSettings({ smsEnabled: v })} />,
        },
        {
          label: 'Email Alerts', desc: 'Send email notifications for faults and maintenance',
          control: <ToggleSwitch value={settings.emailEnabled} onChange={v => updateSettings({ emailEnabled: v })} />,
        },
        {
          label: 'In-App Notifications', desc: 'Show real-time alerts in the dashboard',
          control: <ToggleSwitch value={settings.inAppEnabled} onChange={v => updateSettings({ inAppEnabled: v })} />,
        },
      ],
    },
    {
      title: '📞 Contact Configuration',
      icon: '📞',
      items: [
        {
          label: 'Alert Phone Number', desc: 'Receives SMS alerts for critical events',
          control: <input className="input-field" value={settings.alertPhone} onChange={e => updateSettings({ alertPhone: e.target.value })} style={{ width: '180px' }} placeholder="+1-555-0100" />,
        },
        {
          label: 'Alert Email Address', desc: 'Receives email notifications',
          control: <input className="input-field" value={settings.alertEmail} onChange={e => updateSettings({ alertEmail: e.target.value })} style={{ width: '200px' }} placeholder="alerts@windtech.io" />,
        },
      ],
    },
    {
      title: '🎨 Appearance',
      icon: '🎨',
      items: [
        {
          label: 'Dark Mode', desc: 'Toggle between dark energy theme and light mode',
          control: <ToggleSwitch value={darkMode} onChange={() => toggleDarkMode()} />,
        },
      ],
    },
  ];

  return (
    <AppLayout title="Settings" subtitle="Configure thresholds, alerts, and system parameters">
      {!isAdmin && (
        <div style={{ background: 'rgba(255,183,3,0.1)', border: '1px solid rgba(255,183,3,0.3)', borderRadius: '10px', padding: '1rem', marginBottom: '1.5rem', fontSize: '0.85rem', color: 'var(--warning)', display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
          🔒 <strong>View-only mode:</strong> Admin role required to modify system settings.
        </div>
      )}

      {/* Settings Sections */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(480px, 1fr))', gap: '1.5rem', marginBottom: '1.5rem' }}>
        {sections.map(section => (
          <div key={section.title} className="glass-card" style={{ padding: '1.5rem' }}>
            <div style={{ fontWeight: 700, fontSize: '1rem', color: 'var(--text-primary)', marginBottom: '0.25rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              {section.title}
            </div>
            <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: '0.5rem' }}>Configure {section.title.toLowerCase().replace(/[^a-z ]/g, '').trim()}</div>
            <div>
              {section.items.map(item => (
                <SettingRow key={item.label} label={item.label} description={item.desc}>
                  <fieldset disabled={!isAdmin} style={{ border: 'none', padding: 0, opacity: isAdmin ? 1 : 0.5 }}>
                    {item.control}
                  </fieldset>
                </SettingRow>
              ))}
            </div>
          </div>
        ))}
      </div>

      {/* AI Optimization Suggestion */}
      <div className="ai-card" style={{ marginBottom: '1.5rem' }}>
        <div className="ai-header">
          <span style={{ fontSize: '1.2rem' }}>🤖</span>
          <div className="ai-label">AI Threshold Optimization</div>
        </div>
        <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', lineHeight: 1.7, marginBottom: '1rem' }}>
          Based on recent sensor patterns, our AI model suggests the following threshold adjustments:
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: '0.75rem' }}>
          {[
            { label: 'RPM High', current: settings.rpmHighThreshold, suggested: 1900, unit: 'RPM', reason: 'Reduce wind gust false positives' },
            { label: 'Vibration Limit', current: settings.vibrationLimit, suggested: 0.45, unit: 'g', reason: 'Early bearing fault detection' },
            { label: 'Cooldown Time', current: settings.cooldownTime, suggested: 45, unit: 'sec', reason: 'Safer restart cycle' },
          ].map(s => (
            <div key={s.label} style={{ background: 'rgba(255,255,255,0.04)', borderRadius: '10px', padding: '0.85rem' }}>
              <div style={{ fontSize: '0.7rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.06em', color: '#a78bfa', marginBottom: '0.4rem' }}>{s.label}</div>
              <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'baseline', marginBottom: '4px' }}>
                <span style={{ fontFamily: 'Orbitron', fontSize: '0.9rem', color: 'var(--text-muted)' }}>{s.current}</span>
                <span style={{ color: 'var(--text-muted)', fontSize: '0.8rem' }}>→</span>
                <span style={{ fontFamily: 'Orbitron', fontSize: '0.9rem', color: '#a78bfa', fontWeight: 700 }}>{s.suggested} <span style={{ fontSize: '0.65rem', fontWeight: 400 }}>{s.unit}</span></span>
              </div>
              <div style={{ fontSize: '0.7rem', color: 'var(--text-secondary)' }}>{s.reason}</div>
              {isAdmin && (
                <button className="btn btn-ghost" style={{ marginTop: '0.5rem', padding: '0.3rem 0.7rem', fontSize: '0.7rem', width: '100%' }}
                  onClick={() => {
                    if (s.label === 'RPM High') updateSettings({ rpmHighThreshold: s.suggested });
                    else if (s.label === 'Vibration Limit') updateSettings({ vibrationLimit: s.suggested });
                    else if (s.label === 'Cooldown Time') updateSettings({ cooldownTime: s.suggested });
                  }}>Apply ✓</button>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Save Button */}
      {isAdmin && (
        <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
          <button className="btn btn-primary" style={{ padding: '0.8rem 2rem', fontSize: '0.95rem' }} onClick={handleSave}>
            💾 Save Settings
          </button>
          {saved && <div style={{ color: 'var(--success)', fontSize: '0.85rem', fontWeight: 600 }}>✅ Settings saved successfully!</div>}
        </div>
      )}
    </AppLayout>
  );
}
