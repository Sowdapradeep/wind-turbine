'use client';
import AppLayout from '@/components/AppLayout';
import { useAppStore } from '@/lib/store';
import { useState } from 'react';

const PRIORITY_COLOR: Record<string, string> = {
  Low: 'var(--success)', Medium: 'var(--warning)', High: '#ff9f1c', Urgent: 'var(--danger)'
};
const STATUS_COLOR: Record<string, string> = {
  Pending: 'var(--warning)', 'In Progress': 'var(--secondary)', Completed: 'var(--success)'
};

function FaultCard({ fault, turbineName }: { fault: any; turbineName: string }) {
  const [open, setOpen] = useState(false);
  const sevColors: Record<string, string> = { Low: 'var(--success)', Medium: 'var(--warning)', High: '#ff9f1c', Critical: 'var(--danger)' };
  const sevColor = sevColors[fault.severity] || 'var(--text-secondary)';
  return (
    <div className="glass-card" style={{ padding: '1.25rem', marginBottom: '0.75rem', borderLeft: `3px solid ${sevColor}` }}>
      <div style={{ display: 'flex', gap: '1rem', alignItems: 'flex-start', cursor: 'pointer' }} onClick={() => setOpen(!open)}>
        <span style={{ fontSize: '1.5rem' }}>{fault.faultType === 'Bearing Fault' ? '⚙️' : fault.faultType === 'Blade Damage' ? '🌀' : fault.faultType === 'Wind Gust' ? '💨' : '📡'}</span>
        <div style={{ flex: 1 }}>
          <div style={{ fontWeight: 700, color: 'var(--text-primary)' }}>{fault.faultType}</div>
          <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', marginTop: '2px' }}>{turbineName} • {new Date(fault.timestamp).toLocaleString()}</div>
        </div>
        <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
          <span className={`badge ${fault.severity === 'Critical' ? 'badge-danger' : fault.severity === 'High' ? 'badge-warning' : 'badge-normal'}`}>{fault.severity}</span>
          {fault.resolved && <span className="badge badge-normal">Resolved</span>}
          <span style={{ color: 'var(--text-muted)', fontSize: '1rem' }}>{open ? '▲' : '▼'}</span>
        </div>
      </div>
      {open && (
        <div style={{ marginTop: '1rem', paddingTop: '1rem', borderTop: '1px solid var(--border)' }}>
          <div style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', marginBottom: '0.75rem' }}>{fault.description}</div>
          <div style={{ background: 'rgba(0,212,170,0.06)', border: '1px solid rgba(0,212,170,0.15)', borderRadius: '8px', padding: '0.75rem' }}>
            <span style={{ fontSize: '0.72rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em', color: 'var(--primary)' }}>✅ Recommended Action</span>
            <p style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', marginTop: '6px', lineHeight: 1.6 }}>{fault.recommendedAction}</p>
          </div>
        </div>
      )}
    </div>
  );
}

function MaintenanceCard({ record, turbineName }: { record: any; turbineName: string }) {
  const { updateMaintenanceStatus } = useAppStore();
  const [open, setOpen] = useState(false);
  const pColor = PRIORITY_COLOR[record.priority] || 'var(--text-secondary)';
  const sColor = STATUS_COLOR[record.status] || 'var(--text-secondary)';

  return (
    <div className="glass-card" style={{ padding: '1.25rem', marginBottom: '0.75rem', borderLeft: `3px solid ${pColor}` }}>
      <div style={{ display: 'flex', gap: '1rem', alignItems: 'flex-start', cursor: 'pointer' }} onClick={() => setOpen(!open)}>
        <span style={{ fontSize: '1.5rem' }}>🔧</span>
        <div style={{ flex: 1 }}>
          <div style={{ fontWeight: 700, color: 'var(--text-primary)' }}>{record.issue}</div>
          <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', marginTop: '2px' }}>{turbineName} • {new Date(record.timestamp).toLocaleString()}</div>
          <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '2px' }}>👷 {record.technicianAssigned}</div>
        </div>
        <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center', flexWrap: 'wrap' }}>
          <span style={{ padding: '2px 8px', borderRadius: '12px', fontSize: '0.68rem', fontWeight: 700, background: `${pColor}22`, color: pColor, border: `1px solid ${pColor}44` }}>{record.priority}</span>
          <span style={{ padding: '2px 8px', borderRadius: '12px', fontSize: '0.68rem', fontWeight: 700, background: `${sColor}22`, color: sColor, border: `1px solid ${sColor}44` }}>{record.status}</span>
          <span style={{ color: 'var(--text-muted)', fontSize: '1rem' }}>{open ? '▲' : '▼'}</span>
        </div>
      </div>
      {open && (
        <div style={{ marginTop: '1rem', paddingTop: '1rem', borderTop: '1px solid var(--border)' }}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '1rem' }}>
            <div style={{ background: 'rgba(255,255,255,0.03)', borderRadius: '8px', padding: '0.75rem' }}>
              <div style={{ fontSize: '0.68rem', fontWeight: 700, textTransform: 'uppercase', color: 'var(--text-muted)', marginBottom: '4px' }}>Contact Person</div>
              <div style={{ fontSize: '0.82rem', color: 'var(--text-primary)' }}>📞 {record.contactPerson}</div>
            </div>
            <div style={{ background: 'rgba(255,255,255,0.03)', borderRadius: '8px', padding: '0.75rem' }}>
              <div style={{ fontSize: '0.68rem', fontWeight: 700, textTransform: 'uppercase', color: 'var(--text-muted)', marginBottom: '4px' }}>Technician</div>
              <div style={{ fontSize: '0.82rem', color: 'var(--text-primary)' }}>🔧 {record.technicianAssigned}</div>
            </div>
          </div>
          <div style={{ marginBottom: '1rem' }}>
            <div style={{ fontSize: '0.72rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em', color: 'var(--primary)', marginBottom: '0.6rem' }}>📋 Repair Steps</div>
            <ol style={{ paddingLeft: '1.2rem', display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
              {record.repairSteps.map((step: string, i: number) => (
                <li key={i} style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', lineHeight: 1.5 }}>{step}</li>
              ))}
            </ol>
          </div>
          <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
            {['Pending', 'In Progress', 'Completed'].map(s => (
              <button key={s} className={`btn ${record.status === s ? 'btn-primary' : 'btn-ghost'}`}
                style={{ padding: '0.4rem 0.9rem', fontSize: '0.75rem' }}
                onClick={(e) => { e.stopPropagation(); updateMaintenanceStatus(record.id, s as any); }}>
                {s}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

export default function MaintenancePage() {
  const { faultRecords, maintenanceRecords, turbines } = useAppStore();
  const [tab, setTab] = useState<'faults' | 'maintenance'>('maintenance');
  const getTurbineName = (id: string) => turbines.find(t => t.id === id)?.name || id;

  const activeFaults = faultRecords.filter(f => !f.resolved);
  const pendingMaint = maintenanceRecords.filter(r => r.status !== 'Completed');

  return (
    <AppLayout title="Maintenance Center" subtitle="Fault tracking, repair guidance & technician dispatch">
      {/* Summary Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(160px, 1fr))', gap: '1rem', marginBottom: '1.5rem' }}>
        {[
          { icon: '⚠️', label: 'Active Faults', value: activeFaults.length, color: 'var(--danger)' },
          { icon: '🔧', label: 'Pending Repairs', value: pendingMaint.length, color: 'var(--warning)' },
          { icon: '✅', label: 'Resolved Faults', value: faultRecords.filter(f => f.resolved).length, color: 'var(--success)' },
          { icon: '👷', label: 'Technicians', value: 1, color: 'var(--secondary)' },
        ].map(card => (
          <div key={card.label} className="glass-card stat-card fade-in">
            <div className="stat-icon" style={{ background: `${card.color}18` }}><span style={{ fontSize: '1.3rem' }}>{card.icon}</span></div>
            <div className="stat-value" style={{ color: card.color }}>{card.value}</div>
            <div className="stat-label">{card.label}</div>
          </div>
        ))}
      </div>

      {/* Tabs */}
      <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '1.25rem' }}>
        {['maintenance', 'faults'].map(t => (
          <button key={t} className={`turbine-tab ${tab === t ? 'active' : ''}`} onClick={() => setTab(t as any)}>
            {t === 'maintenance' ? '🔧 Maintenance Records' : '⚠️ Fault Records'}
          </button>
        ))}
      </div>

      {tab === 'faults' && (
        <div>
          <div className="section-header">
            <div className="section-title">⚠️ Fault Records</div>
            <div className="section-subtitle">{faultRecords.length} total faults across all turbines</div>
          </div>
          {faultRecords.length === 0 && <div style={{ color: 'var(--text-muted)', textAlign: 'center', padding: '3rem' }}>No fault records found.</div>}
          {faultRecords.map(f => <FaultCard key={f.id} fault={f} turbineName={getTurbineName(f.turbineId)} />)}
        </div>
      )}

      {tab === 'maintenance' && (
        <div>
          <div className="section-header">
            <div className="section-title">🔧 Maintenance Records</div>
            <div className="section-subtitle">{maintenanceRecords.length} total maintenance records</div>
          </div>
          {maintenanceRecords.length === 0 && <div style={{ color: 'var(--text-muted)', textAlign: 'center', padding: '3rem' }}>No maintenance records found.</div>}
          {maintenanceRecords.map(r => <MaintenanceCard key={r.id} record={r} turbineName={getTurbineName(r.turbineId)} />)}
        </div>
      )}
    </AppLayout>
  );
}
