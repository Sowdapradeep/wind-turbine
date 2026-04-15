'use client';
import { useAppStore } from '@/lib/store';
import AppLayout from '@/components/AppLayout';
import { RPMChart, VibrationChart, UptimeChart, FaultHistoryChart, MultiTurbineChart } from '@/components/Charts';
import { useState, useEffect } from 'react';

function StatusBadge({ status }: { status: string }) {
  const cls = status === 'Normal' ? 'badge-normal' : status === 'Warning' ? 'badge-warning' : status === 'Shutdown' ? 'badge-shutdown' : status === 'Cooldown' ? 'badge-cooldown' : 'badge-danger';
  return <span className={`badge ${cls}`}>{status}</span>;
}

function StatCard({ icon, label, value, unit, color, delta, bgColor }: any) {
  return (
    <div className="glass-card stat-card fade-in">
      <div className="stat-icon" style={{ background: bgColor || 'rgba(0,212,170,0.1)' }}>
        <span style={{ fontSize: '1.3rem' }}>{icon}</span>
      </div>
      <div className="stat-value" style={{ color: color || 'var(--text-primary)' }}>
        {value}<span style={{ fontSize: '0.9rem', fontWeight: 400, color: 'var(--text-secondary)', marginLeft: '4px' }}>{unit}</span>
      </div>
      <div className="stat-label">{label}</div>
      {delta && <div className="stat-delta" style={{ color: 'var(--success)' }}>↑ {delta}</div>}
    </div>
  );
}

function FaultModule({ turbine }: { turbine: any }) {
  const actions: Record<string, string> = {
    'Wind Gust': 'Engage auto-throttle. Monitor for sustained high winds. Check governor settings.',
    'Bearing Fault': 'Schedule immediate bearing inspection. Stop turbine if vibration exceeds 0.8g. Arrange lubrication.',
    'Blade Damage': 'Emergency shutdown required. Do not restart. Arrange blade inspection team.',
    'Sensor Failure': 'Check sensor wiring and power supply. Restart sensor module. Verify data stream.',
    'None': 'System operating normally. Continue routine monitoring schedule.',
  };

  const isFault = turbine.faultType !== 'None';
  return (
    <div className={`${isFault ? 'fault-card' : 'fault-card fault-none'} fade-in`}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '0.75rem' }}>
        <span style={{ fontSize: '1.5rem' }}>{isFault ? '⚠️' : '✅'}</span>
        <div>
          <div style={{ fontWeight: 700, fontSize: '0.95rem', color: 'var(--text-primary)' }}>
            {isFault ? turbine.faultType : 'No Active Faults'}
          </div>
          <div style={{ fontSize: '0.72rem', color: 'var(--text-secondary)', marginTop: '2px' }}>
            Smart Fault Detection • AI Classification
          </div>
        </div>
        <div style={{ marginLeft: 'auto' }}>
          <span className={`badge ${isFault ? (turbine.severity === 'Critical' ? 'badge-danger' : turbine.severity === 'High' ? 'badge-warning' : 'badge-cooldown') : 'badge-normal'}`}>
            {turbine.severity}
          </span>
        </div>
      </div>
      <div style={{ padding: '0.75rem', background: 'rgba(255,255,255,0.04)', borderRadius: '8px', fontSize: '0.82rem', color: 'var(--text-secondary)', lineHeight: 1.5 }}>
        <span style={{ color: 'var(--primary)', fontWeight: 600 }}>Recommended Action: </span>
        {actions[turbine.faultType] || actions['None']}
      </div>
    </div>
  );
}

function ControlPanel({ turbine }: { turbine: any }) {
  const { controlTurbine, currentUser } = useAppStore();
  const [lastAction, setLastAction] = useState('');

  const canControl = currentUser?.role === 'admin' || currentUser?.role === 'operator';

  const handleAction = (action: 'start' | 'stop' | 'restart' | 'emergency' | 'reset') => {
    controlTurbine(turbine.id, action);
    setLastAction(`${action} executed at ${new Date().toLocaleTimeString()}`);
  };

  const controls = [
    { action: 'start' as const, label: 'Start Turbine', icon: '▶️', cls: 'btn-success', disabled: turbine.status === 'Normal' },
    { action: 'stop' as const, label: 'Stop Turbine', icon: '⏹️', cls: 'btn-ghost', disabled: turbine.status === 'Shutdown' },
    { action: 'restart' as const, label: 'Manual Restart', icon: '🔄', cls: 'btn-warning', disabled: false },
    { action: 'emergency' as const, label: 'Emergency Shutdown', icon: '🛑', cls: 'btn-danger', disabled: false },
    { action: 'reset' as const, label: 'Reset Fault Lock', icon: '🔓', cls: 'btn-ghost', disabled: turbine.faultType === 'None' },
  ];

  return (
    <div className="glass-card" style={{ padding: '1.5rem' }}>
      <div className="section-title" style={{ marginBottom: '1rem' }}>🎮 Turbine Control Panel</div>
      {!canControl && (
        <div style={{ background: 'rgba(255,183,3,0.1)', border: '1px solid rgba(255,183,3,0.3)', borderRadius: '8px', padding: '0.7rem 1rem', fontSize: '0.8rem', color: 'var(--warning)', marginBottom: '1rem' }}>
          🔒 View-only mode. Admin/Operator role required to control turbines.
        </div>
      )}
      <div className="control-grid">
        {controls.map(c => (
          <button key={c.action} className={`btn ${c.cls}`}
            onClick={() => handleAction(c.action)}
            disabled={!canControl || c.disabled}>
            {c.icon} {c.label}
          </button>
        ))}
      </div>
      {lastAction && (
        <div style={{ marginTop: '0.75rem', fontSize: '0.75rem', color: 'var(--success)', background: 'rgba(6,214,160,0.08)', padding: '0.5rem 0.75rem', borderRadius: '6px' }}>
          ✅ {lastAction}
        </div>
      )}
    </div>
  );
}

function AIInsight({ turbine }: { turbine: any }) {
  const riskScore = turbine.faultType === 'None' ? 15 : turbine.severity === 'Low' ? 30 : turbine.severity === 'Medium' ? 55 : turbine.severity === 'High' ? 75 : 95;
  const riskColor = riskScore < 30 ? 'var(--success)' : riskScore < 60 ? 'var(--warning)' : 'var(--danger)';

  return (
    <div className="ai-card fade-in">
      <div className="ai-header">
        <span style={{ fontSize: '1.2rem' }}>🤖</span>
        <div className="ai-label">AI Predictive Analysis</div>
        <div style={{ marginLeft: 'auto', fontSize: '0.65rem', color: 'var(--text-muted)' }}>GPT-Enhanced</div>
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem', marginBottom: '0.75rem' }}>
        <div style={{ background: 'rgba(255,255,255,0.04)', borderRadius: '8px', padding: '0.75rem' }}>
          <div style={{ fontSize: '0.68rem', color: 'var(--text-secondary)', marginBottom: '4px', textTransform: 'uppercase', letterSpacing: '0.06em' }}>Failure Risk</div>
          <div style={{ fontSize: '1.5rem', fontFamily: 'Orbitron', fontWeight: 700, color: riskColor }}>{riskScore}%</div>
          <div className="progress-bar-wrap" style={{ marginTop: '6px' }}>
            <div className="progress-bar-fill" style={{ width: `${riskScore}%`, background: riskColor }} />
          </div>
        </div>
        <div style={{ background: 'rgba(255,255,255,0.04)', borderRadius: '8px', padding: '0.75rem' }}>
          <div style={{ fontSize: '0.68rem', color: 'var(--text-secondary)', marginBottom: '4px', textTransform: 'uppercase', letterSpacing: '0.06em' }}>Next Maint.</div>
          <div style={{ fontSize: '1rem', fontFamily: 'Orbitron', fontWeight: 700, color: 'var(--secondary)' }}>{riskScore > 60 ? '2 Days' : '14 Days'}</div>
          <div style={{ fontSize: '0.68rem', color: 'var(--text-muted)', marginTop: '4px' }}>Predicted</div>
        </div>
      </div>
      <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', lineHeight: 1.5 }}>
        <span style={{ color: '#a78bfa', fontWeight: 600 }}>Pattern Analysis: </span>
        {turbine.faultType === 'None'
          ? 'All sensor readings within normal range. Threshold optimization: consider reducing vibration limit to 0.45g for early detection.'
          : `Anomaly pattern detected in ${turbine.faultType}. Historical data suggests ${riskScore > 60 ? 'urgent intervention' : 'monitoring'} required. Recommend threshold review.`}
      </div>
    </div>
  );
}

export default function DashboardPage() {
  const { turbines, selectedTurbineId } = useAppStore();
  const turbine = turbines.find(t => t.id === selectedTurbineId) || turbines[0];
  const [time, setTime] = useState(new Date());

  useEffect(() => {
    const t = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(t);
  }, []);

  if (!turbine) return null;

  return (
    <AppLayout title="Dashboard" subtitle={`Real-time monitoring • ${time.toLocaleTimeString()}`}>
      {/* Stats Grid */}
      <div className="stats-grid">
        <StatCard icon="⚡" label="Current RPM" value={turbine.rpm.toLocaleString()} unit="rpm" color="var(--primary)" bgColor="rgba(0,212,170,0.1)" delta="+2.3%" />
        <StatCard icon="📳" label="Vibration Level" value={turbine.vibration.toFixed(3)} unit="g" color={turbine.vibration > 0.5 ? 'var(--danger)' : 'var(--success)'} bgColor="rgba(255,77,109,0.1)" />
        <StatCard icon="🔋" label="Power Output" value={turbine.powerOutput.toFixed(2)} unit="kW" color="var(--secondary)" bgColor="rgba(0,153,255,0.1)" delta="+5.1%" />
        <StatCard icon="💨" label="Wind Speed" value={turbine.windSpeed.toFixed(1)} unit="m/s" color="#a78bfa" bgColor="rgba(124,58,237,0.1)" />
        <div className="glass-card stat-card fade-in">
          <div className="stat-icon" style={{ background: 'rgba(255,183,3,0.1)' }}>🔁</div>
          <div style={{ fontSize: '0.75rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.06em', color: 'var(--text-secondary)', marginBottom: '0.5rem' }}>Status</div>
          <StatusBadge status={turbine.status} />
          <div className="stat-label" style={{ marginTop: '0.5rem' }}>Retry Count: {turbine.retryCount}</div>
        </div>
        <StatCard icon="📈" label="Uptime" value={turbine.uptime.toFixed(1)} unit="%" color="var(--success)" bgColor="rgba(6,214,160,0.1)" delta="7-day avg" />
        <div className="glass-card stat-card fade-in" style={{ gridColumn: 'span 1' }}>
          <div className="stat-icon" style={{ background: 'rgba(0,212,170,0.1)' }}>🕐</div>
          <div style={{ fontSize: '0.68rem', color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: '4px' }}>Last Updated</div>
          <div style={{ fontSize: '0.9rem', fontFamily: 'Orbitron', color: 'var(--text-primary)', fontWeight: 600 }}>
            {new Date(turbine.lastUpdated).toLocaleTimeString()}
          </div>
          <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)', marginTop: '4px' }}>{turbine.location}</div>
        </div>
      </div>

      {/* Fault + AI Row */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '1.5rem' }}>
        <FaultModule turbine={turbine} />
        <AIInsight turbine={turbine} />
      </div>

      {/* Control Panel */}
      <div style={{ marginBottom: '1.5rem' }}>
        <ControlPanel turbine={turbine} />
      </div>

      {/* Charts */}
      <div className="charts-grid" style={{ marginBottom: '1.5rem' }}>
        <RPMChart />
        <VibrationChart />
        <UptimeChart />
        <FaultHistoryChart />
      </div>

      {/* Multi-turbine comparison */}
      <MultiTurbineChart />
    </AppLayout>
  );
}
