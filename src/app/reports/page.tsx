'use client';
import AppLayout from '@/components/AppLayout';
import { useAppStore } from '@/lib/store';
import { useState } from 'react';
import { BarChart, Bar, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend } from 'recharts';

const CustomTooltip = ({ active, payload, label }: any) => {
  if (active && payload && payload.length) {
    return (
      <div style={{ background: 'rgba(10,14,26,0.95)', border: '1px solid rgba(0,212,170,0.3)', borderRadius: '10px', padding: '0.75rem', fontSize: '0.8rem' }}>
        <div style={{ color: 'var(--text-secondary)', marginBottom: '4px' }}>{label}</div>
        {payload.map((p: any) => <div key={p.name} style={{ color: p.color, fontWeight: 600 }}>{p.name}: {p.value}</div>)}
      </div>
    );
  }
  return null;
};

function exportCSV(data: any[], filename: string) {
  const headers = Object.keys(data[0] || {}).join(',');
  const rows = data.map(r => Object.values(r).join(',')).join('\n');
  const blob = new Blob([`${headers}\n${rows}`], { type: 'text/csv' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a'); a.href = url; a.download = filename; a.click();
}

function exportPDF(turbineName: string, stats: any) {
  // Simple text-based "PDF" via print window
  const content = `
    <html><head><title>WindCore Report</title>
    <style>body{font-family:Arial;padding:2rem;color:#000} h1{color:#00a882} table{border-collapse:collapse;width:100%} td,th{border:1px solid #ccc;padding:8px} th{background:#f0f0f0}</style>
    </head><body>
    <h1>🌬️ WindCore — Turbine Report</h1>
    <p><strong>Generated:</strong> ${new Date().toLocaleString()}</p>
    <p><strong>Turbine:</strong> ${turbineName}</p>
    <h2>Performance Summary</h2>
    <table><tr><th>Metric</th><th>Value</th></tr>
    ${Object.entries(stats).map(([k, v]) => `<tr><td>${k}</td><td>${v}</td></tr>`).join('')}
    </table>
    </body></html>`;
  const win = window.open('', '_blank');
  if (win) { win.document.write(content); win.print(); }
}

export default function ReportsPage() {
  const { turbines, selectedTurbineId, faultRecords, maintenanceRecords, eventLogs } = useAppStore();
  const turbine = turbines.find(t => t.id === selectedTurbineId) || turbines[0];
  const [dateRange, setDateRange] = useState('7d');

  // Power trend data
  const powerData = turbine.history.slice(-10).map((h, i) => ({
    time: new Date(h.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    'Power (kW)': h.powerOutput,
    'RPM': Math.round(h.rpm / 100),
  }));

  // Fault distribution
  const faultMap: Record<string, number> = {};
  faultRecords.forEach(f => { faultMap[f.faultType] = (faultMap[f.faultType] || 0) + 1; });
  const pieData = Object.entries(faultMap).map(([name, value]) => ({ name, value }));
  const PIE_COLORS = ['#00d4aa', '#ff4d6d', '#ffb703', '#7c3aed', '#0099ff'];

  // Turbine comparison
  const compareData = turbines.map(t => ({
    name: t.name,
    'Avg RPM': Math.round(t.history.reduce((s, h) => s + h.rpm, 0) / (t.history.length || 1)),
    'Uptime %': t.uptime,
    'Power kW': t.powerOutput,
  }));

  const stats_pdf = {
    'Current RPM': turbine.rpm,
    'Vibration (g)': turbine.vibration,
    'Power Output (kW)': turbine.powerOutput,
    'Wind Speed (m/s)': turbine.windSpeed,
    'Status': turbine.status,
    'Uptime %': turbine.uptime,
    'Fault Type': turbine.faultType,
    'Severity': turbine.severity,
  };

  // CSV export data
  const csvData = turbine.history.slice(-20).map(h => ({
    timestamp: new Date(h.timestamp).toISOString(),
    rpm: h.rpm,
    vibration: h.vibration,
    power_kw: h.powerOutput,
    wind_speed: h.windSpeed,
  }));

  const logsCSV = eventLogs.map(l => ({
    timestamp: new Date(l.timestamp).toISOString(),
    turbine_id: l.turbineId,
    event: l.event,
    category: l.category,
    details: `"${l.details}"`,
  }));

  return (
    <AppLayout title="Reports & Analytics" subtitle="Export logs, view charts, and generate performance summaries">
      {/* Controls Row */}
      <div style={{ display: 'flex', gap: '1rem', marginBottom: '1.5rem', flexWrap: 'wrap', alignItems: 'center' }}>
        <div style={{ display: 'flex', gap: '0.4rem' }}>
          {['24h', '7d', '30d'].map(r => (
            <button key={r} className={`turbine-tab ${dateRange === r ? 'active' : ''}`} onClick={() => setDateRange(r)} style={{ padding: '0.4rem 0.9rem', fontSize: '0.78rem' }}>{r}</button>
          ))}
        </div>
        <div style={{ marginLeft: 'auto', display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
          <button className="btn btn-primary" onClick={() => exportCSV(csvData, `sensor_data_${turbine.name}_${dateRange}.csv`)}>📥 Export Sensor CSV</button>
          <button className="btn btn-ghost" onClick={() => exportCSV(logsCSV, `event_logs_${dateRange}.csv`)}>📥 Export Event Logs</button>
          <button className="btn btn-ghost" onClick={() => exportPDF(turbine.name, stats_pdf)}>🖨️ Export PDF Report</button>
        </div>
      </div>

      {/* Summary Stats */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(160px, 1fr))', gap: '1rem', marginBottom: '1.5rem' }}>
        {[
          { icon: '⚡', label: 'Total Faults', value: faultRecords.length, color: 'var(--danger)' },
          { icon: '✅', label: 'Resolved', value: faultRecords.filter(f => f.resolved).length, color: 'var(--success)' },
          { icon: '🔧', label: 'Maintenance Jobs', value: maintenanceRecords.length, color: 'var(--warning)' },
          { icon: '📋', label: 'Event Logs', value: eventLogs.length, color: 'var(--secondary)' },
          { icon: '📈', label: 'Avg Uptime', value: `${(turbines.reduce((s,t)=>s+t.uptime,0)/turbines.length).toFixed(1)}%`, color: 'var(--primary)' },
        ].map(c => (
          <div key={c.label} className="glass-card stat-card fade-in">
            <div className="stat-icon" style={{ background: `${c.color}18` }}><span style={{ fontSize: '1.3rem' }}>{c.icon}</span></div>
            <div className="stat-value" style={{ color: c.color, fontSize: '1.6rem' }}>{c.value}</div>
            <div className="stat-label">{c.label}</div>
          </div>
        ))}
      </div>

      {/* Charts Row 1 */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '1.5rem' }}>
        <div className="glass-card chart-container">
          <div className="chart-title">⚡ Power Output & RPM Trend</div>
          <ResponsiveContainer width="100%" height={220}>
            <LineChart data={powerData}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
              <XAxis dataKey="time" tick={{ fill: '#8ba3b0', fontSize: 10 }} tickLine={false} />
              <YAxis tick={{ fill: '#8ba3b0', fontSize: 10 }} tickLine={false} axisLine={false} />
              <Tooltip content={<CustomTooltip />} />
              <Legend wrapperStyle={{ fontSize: '0.75rem', color: '#8ba3b0' }} />
              <Line type="monotone" dataKey="Power (kW)" stroke="#0099ff" strokeWidth={2} dot={false} />
              <Line type="monotone" dataKey="RPM" stroke="#00d4aa" strokeWidth={2} dot={false} strokeDasharray="5 3" />
            </LineChart>
          </ResponsiveContainer>
        </div>

        <div className="glass-card chart-container">
          <div className="chart-title">🥧 Fault Type Distribution</div>
          <ResponsiveContainer width="100%" height={220}>
            <PieChart>
              <Pie data={pieData} cx="50%" cy="50%" innerRadius={55} outerRadius={85}
                dataKey="value" nameKey="name" paddingAngle={3}>
                {pieData.map((_, i) => <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />)}
              </Pie>
              <Tooltip content={<CustomTooltip />} />
              <Legend wrapperStyle={{ fontSize: '0.75rem', color: '#8ba3b0' }} />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Turbine Comparison Chart */}
      <div className="glass-card chart-container" style={{ marginBottom: '1.5rem' }}>
        <div className="chart-title">🌐 Multi-Turbine Performance Comparison</div>
        <ResponsiveContainer width="100%" height={240}>
          <BarChart data={compareData}>
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
            <XAxis dataKey="name" tick={{ fill: '#8ba3b0', fontSize: 11 }} tickLine={false} />
            <YAxis tick={{ fill: '#8ba3b0', fontSize: 10 }} tickLine={false} axisLine={false} />
            <Tooltip content={<CustomTooltip />} />
            <Legend wrapperStyle={{ fontSize: '0.75rem', color: '#8ba3b0' }} />
            <Bar dataKey="Avg RPM" fill="#00d4aa" radius={[4,4,0,0]} />
            <Bar dataKey="Uptime %" fill="#0099ff" radius={[4,4,0,0]} />
            <Bar dataKey="Power kW" fill="#7c3aed" radius={[4,4,0,0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Event Logs Table */}
      <div className="glass-card" style={{ padding: '1.5rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
          <div className="section-title">📋 Event Log</div>
          <button className="btn btn-ghost" style={{ fontSize: '0.75rem', padding: '0.4rem 0.9rem' }} onClick={() => exportCSV(logsCSV, 'event_logs.csv')}>📥 Export</button>
        </div>
        <div style={{ overflowX: 'auto' }}>
          <table className="data-table">
            <thead><tr><th>Time</th><th>Turbine</th><th>Event</th><th>Category</th><th>Details</th></tr></thead>
            <tbody>
              {eventLogs.slice(0, 12).map(log => {
                const catColor: Record<string,string> = { control: 'var(--secondary)', fault: 'var(--danger)', maintenance: 'var(--warning)', sensor: 'var(--primary)', system: '#a78bfa' };
                return (
                  <tr key={log.id}>
                    <td style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{new Date(log.timestamp).toLocaleString()}</td>
                    <td style={{ fontWeight: 600 }}>{turbines.find(t=>t.id===log.turbineId)?.name || log.turbineId}</td>
                    <td style={{ fontWeight: 600 }}>{log.event}</td>
                    <td><span style={{ padding: '2px 8px', borderRadius: '10px', fontSize: '0.68rem', fontWeight: 700, background: `${catColor[log.category]}22`, color: catColor[log.category] }}>{log.category}</span></td>
                    <td style={{ color: 'var(--text-secondary)', fontSize: '0.8rem' }}>{log.details}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </AppLayout>
  );
}
