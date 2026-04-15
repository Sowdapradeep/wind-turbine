'use client';
import AppLayout from '@/components/AppLayout';
import { useAppStore } from '@/lib/store';
import { RPMChart, VibrationChart, UptimeChart } from '@/components/Charts';
import { useState } from 'react';

function GaugeRing({ value, max, color, label, unit }: { value: number; max: number; color: string; label: string; unit: string }) {
  const pct = Math.min(value / max, 1);
  const r = 52; const circ = 2 * Math.PI * r;
  const dash = pct * circ;
  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.5rem' }}>
      <svg width="130" height="130" viewBox="0 0 130 130">
        <circle cx="65" cy="65" r={r} fill="none" stroke="rgba(255,255,255,0.06)" strokeWidth="10" />
        <circle cx="65" cy="65" r={r} fill="none" stroke={color} strokeWidth="10"
          strokeDasharray={`${dash} ${circ}`} strokeLinecap="round"
          transform="rotate(-90 65 65)" style={{ transition: 'stroke-dasharray 0.8s ease', filter: `drop-shadow(0 0 6px ${color})` }} />
        <text x="65" y="58" textAnchor="middle" fill="white" fontSize="16" fontFamily="Orbitron" fontWeight="700">{value.toFixed(value > 10 ? 0 : 2)}</text>
        <text x="65" y="74" textAnchor="middle" fill="#8ba3b0" fontSize="10" fontFamily="Inter">{unit}</text>
      </svg>
      <div style={{ fontSize: '0.72rem', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.08em', color: '#8ba3b0' }}>{label}</div>
    </div>
  );
}

function Timeline({ turbine }: { turbine: any }) {
  const { eventLogs } = useAppStore();
  const logs = eventLogs.filter(l => l.turbineId === turbine.id).slice(0, 8);
  const catColors: Record<string, string> = { control: 'var(--secondary)', fault: 'var(--danger)', maintenance: 'var(--warning)', sensor: 'var(--primary)', system: '#a78bfa' };

  return (
    <div className="glass-card" style={{ padding: '1.5rem' }}>
      <div className="section-title" style={{ marginBottom: '1.25rem' }}>📋 Event Timeline</div>
      <div style={{ position: 'relative' }}>
        <div style={{ position: 'absolute', left: '17px', top: 0, bottom: 0, width: '2px', background: 'var(--border)' }} />
        {logs.length === 0 && <div style={{ color: 'var(--text-muted)', fontSize: '0.85rem', paddingLeft: '2rem' }}>No events logged.</div>}
        {logs.map((log, i) => (
          <div key={log.id} style={{ display: 'flex', gap: '1rem', marginBottom: '1.25rem', position: 'relative' }}>
            <div style={{ width: '34px', height: '34px', borderRadius: '50%', background: catColors[log.category] || 'var(--primary)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.75rem', color: '#0a0e1a', fontWeight: 700, flexShrink: 0, zIndex: 1, boxShadow: `0 0 10px ${catColors[log.category]}` }}>
              {log.category === 'control' ? '⚙' : log.category === 'fault' ? '⚠' : log.category === 'maintenance' ? '🔧' : '●'}
            </div>
            <div style={{ flex: 1, paddingTop: '4px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <div style={{ fontWeight: 600, fontSize: '0.85rem', color: 'var(--text-primary)' }}>{log.event}</div>
                <div style={{ fontSize: '0.68rem', color: 'var(--text-muted)', whiteSpace: 'nowrap' }}>{new Date(log.timestamp).toLocaleTimeString()}</div>
              </div>
              <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', marginTop: '2px' }}>{log.details}</div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function SensorTable({ turbine }: { turbine: any }) {
  return (
    <div className="glass-card" style={{ padding: '1.5rem' }}>
      <div className="section-title" style={{ marginBottom: '1rem' }}>📡 Sensor History (Last 10 Readings)</div>
      <div style={{ overflowX: 'auto' }}>
        <table className="data-table">
          <thead>
            <tr>
              <th>Time</th><th>RPM</th><th>Vibration (g)</th><th>Power (kW)</th><th>Wind (m/s)</th><th>Status</th>
            </tr>
          </thead>
          <tbody>
            {turbine.history.slice(-10).reverse().map((h: any, i: number) => (
              <tr key={i}>
                <td style={{ color: 'var(--text-secondary)', fontSize: '0.78rem' }}>{new Date(h.timestamp).toLocaleTimeString()}</td>
                <td><span style={{ color: 'var(--primary)', fontFamily: 'Orbitron', fontSize: '0.85rem' }}>{h.rpm}</span></td>
                <td><span style={{ color: h.vibration > 0.5 ? 'var(--danger)' : 'var(--success)', fontFamily: 'Orbitron', fontSize: '0.85rem' }}>{h.vibration.toFixed(3)}</span></td>
                <td>{h.powerOutput.toFixed(2)}</td>
                <td>{h.windSpeed?.toFixed(1) ?? '—'}</td>
                <td><span className={`badge ${h.vibration > 0.5 ? 'badge-warning' : 'badge-normal'}`}>{h.vibration > 0.5 ? 'Warning' : 'Normal'}</span></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default function TurbineDetailPage() {
  const { turbines, selectedTurbineId, selectTurbine, controlTurbine, currentUser } = useAppStore();
  const turbine = turbines.find(t => t.id === selectedTurbineId) || turbines[0];
  const canControl = currentUser?.role === 'admin' || currentUser?.role === 'operator';

  if (!turbine) return null;

  const statusColor = turbine.status === 'Normal' ? 'var(--success)' : turbine.status === 'Warning' ? 'var(--warning)' : 'var(--danger)';

  return (
    <AppLayout title="Turbine Detail" subtitle={`${turbine.name} — ${turbine.location}`}>
      {/* Turbine Tabs */}
      <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '1.5rem', flexWrap: 'wrap' }}>
        {turbines.map(t => (
          <button key={t.id} className={`turbine-tab ${selectedTurbineId === t.id ? 'active' : ''}`} onClick={() => selectTurbine(t.id)}>
            {t.status === 'Normal' ? '🟢' : t.status === 'Warning' ? '🟡' : '🔴'} {t.name}
          </button>
        ))}
      </div>

      {/* Hero Card */}
      <div className="glass-card" style={{ padding: '2rem', marginBottom: '1.5rem', background: 'linear-gradient(135deg, rgba(0,212,170,0.07), rgba(0,153,255,0.05))', position: 'relative', overflow: 'hidden' }}>
        <div style={{ position: 'absolute', right: '2rem', top: '50%', transform: 'translateY(-50%)', fontSize: '8rem', opacity: 0.05, userSelect: 'none' }}>🌬️</div>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '2rem', alignItems: 'center' }}>
          {/* Rotor icon */}
          <div style={{ width: '80px', height: '80px', background: `linear-gradient(135deg, ${statusColor}22, ${statusColor}11)`, border: `2px solid ${statusColor}44`, borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
            <span className={`rotor-blade ${turbine.status === 'Shutdown' ? 'rotor-stopped' : turbine.status === 'Warning' ? 'rotor-slow' : ''}`} style={{ fontSize: '2.5rem' }}>🌀</span>
          </div>
          <div style={{ flex: 1 }}>
            <div style={{ fontFamily: 'Orbitron', fontSize: '1.5rem', fontWeight: 700, color: 'var(--text-primary)' }}>{turbine.name}</div>
            <div style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', marginTop: '4px' }}>📍 {turbine.location}</div>
            <div style={{ marginTop: '0.75rem', display: 'flex', gap: '0.75rem', flexWrap: 'wrap', alignItems: 'center' }}>
              <span className={`badge ${turbine.status === 'Normal' ? 'badge-normal' : turbine.status === 'Warning' ? 'badge-warning' : 'badge-shutdown'}`}>{turbine.status}</span>
              {turbine.faultType !== 'None' && <span className="badge badge-danger">{turbine.faultType}</span>}
              <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Retries: {turbine.retryCount}</span>
              <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Uptime: {turbine.uptime}%</span>
            </div>
          </div>
          {/* Gauges */}
          <div style={{ display: 'flex', gap: '1.5rem', flexWrap: 'wrap' }}>
            <GaugeRing value={turbine.rpm} max={2500} color="var(--primary)" label="RPM" unit="rpm" />
            <GaugeRing value={turbine.vibration} max={1} color={turbine.vibration > 0.5 ? 'var(--danger)' : 'var(--success)'} label="Vibration" unit="g" />
            <GaugeRing value={turbine.powerOutput} max={12} color="var(--secondary)" label="Power" unit="kW" />
          </div>
        </div>
      </div>

      {/* Control Buttons */}
      <div className="glass-card" style={{ padding: '1.25rem', marginBottom: '1.5rem' }}>
        <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap', alignItems: 'center' }}>
          <div style={{ fontWeight: 700, fontSize: '0.9rem', color: 'var(--text-primary)', marginRight: '0.5rem' }}>🎮 Controls:</div>
          <button className="btn btn-success" disabled={!canControl || turbine.status === 'Normal'} onClick={() => controlTurbine(turbine.id, 'start')}>▶ Start</button>
          <button className="btn btn-ghost" disabled={!canControl || turbine.status === 'Shutdown'} onClick={() => controlTurbine(turbine.id, 'stop')}>⏹ Stop</button>
          <button className="btn btn-warning" disabled={!canControl} onClick={() => controlTurbine(turbine.id, 'restart')}>🔄 Restart</button>
          <button className="btn btn-danger" disabled={!canControl} onClick={() => controlTurbine(turbine.id, 'emergency')}>🛑 Emergency</button>
          <button className="btn btn-ghost" disabled={!canControl || turbine.faultType === 'None'} onClick={() => controlTurbine(turbine.id, 'reset')}>🔓 Reset Fault</button>
        </div>
      </div>

      {/* Charts Row */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '1rem', marginBottom: '1.5rem' }}>
        <RPMChart />
        <VibrationChart />
        <UptimeChart />
      </div>

      {/* Sensor Table + Timeline */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
        <SensorTable turbine={turbine} />
        <Timeline turbine={turbine} />
      </div>
    </AppLayout>
  );
}
