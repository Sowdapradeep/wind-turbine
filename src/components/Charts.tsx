'use client';
import { useAppStore } from '@/lib/store';
import {
  LineChart, Line, AreaChart, Area, BarChart, Bar,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend
} from 'recharts';

const CustomTooltip = ({ active, payload, label }: any) => {
  if (active && payload && payload.length) {
    return (
      <div style={{ background: 'rgba(10,14,26,0.95)', border: '1px solid rgba(0,212,170,0.3)', borderRadius: '10px', padding: '0.75rem 1rem', fontSize: '0.8rem' }}>
        <div style={{ color: 'var(--text-secondary)', marginBottom: '4px' }}>{label}</div>
        {payload.map((p: any) => (
          <div key={p.name} style={{ color: p.color, fontWeight: 600 }}>{p.name}: {p.value}</div>
        ))}
      </div>
    );
  }
  return null;
};

export function RPMChart() {
  const { turbines, selectedTurbineId } = useAppStore();
  const turbine = turbines.find(t => t.id === selectedTurbineId);
  if (!turbine) return null;

  const data = turbine.history.slice(-15).map((h, i) => ({
    time: new Date(h.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
    RPM: h.rpm,
  }));

  return (
    <div className="glass-card chart-container fade-in">
      <div className="chart-title">⚡ RPM Trend — {turbine.name}</div>
      <ResponsiveContainer width="100%" height={200}>
        <AreaChart data={data}>
          <defs>
            <linearGradient id="rpmGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#00d4aa" stopOpacity={0.3} />
              <stop offset="95%" stopColor="#00d4aa" stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
          <XAxis dataKey="time" tick={{ fill: '#8ba3b0', fontSize: 10 }} tickLine={false} interval={4} />
          <YAxis tick={{ fill: '#8ba3b0', fontSize: 10 }} tickLine={false} axisLine={false} />
          <Tooltip content={<CustomTooltip />} />
          <Area type="monotone" dataKey="RPM" stroke="#00d4aa" strokeWidth={2} fill="url(#rpmGrad)" dot={false} activeDot={{ r: 4, fill: '#00d4aa' }} />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}

export function VibrationChart() {
  const { turbines, selectedTurbineId } = useAppStore();
  const turbine = turbines.find(t => t.id === selectedTurbineId);
  if (!turbine) return null;

  const data = turbine.history.slice(-15).map(h => ({
    time: new Date(h.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
    Vibration: h.vibration,
  }));

  return (
    <div className="glass-card chart-container fade-in-delay-1">
      <div className="chart-title">📳 Vibration Trend — {turbine.name}</div>
      <ResponsiveContainer width="100%" height={200}>
        <AreaChart data={data}>
          <defs>
            <linearGradient id="vibGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#ff4d6d" stopOpacity={0.3} />
              <stop offset="95%" stopColor="#ff4d6d" stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
          <XAxis dataKey="time" tick={{ fill: '#8ba3b0', fontSize: 10 }} tickLine={false} interval={4} />
          <YAxis tick={{ fill: '#8ba3b0', fontSize: 10 }} tickLine={false} axisLine={false} domain={[0, 1]} />
          <Tooltip content={<CustomTooltip />} />
          <Area type="monotone" dataKey="Vibration" stroke="#ff4d6d" strokeWidth={2} fill="url(#vibGrad)" dot={false} activeDot={{ r: 4, fill: '#ff4d6d' }} />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}

export function UptimeChart() {
  const { turbines, selectedTurbineId } = useAppStore();
  const turbine = turbines.find(t => t.id === selectedTurbineId);
  if (!turbine) return null;

  return (
    <div className="glass-card chart-container fade-in-delay-2">
      <div className="chart-title">🕐 Daily Uptime (Hours) — {turbine.name}</div>
      <ResponsiveContainer width="100%" height={200}>
        <BarChart data={turbine.dailyUptime}>
          <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
          <XAxis dataKey="date" tick={{ fill: '#8ba3b0', fontSize: 10 }} tickLine={false} />
          <YAxis tick={{ fill: '#8ba3b0', fontSize: 10 }} tickLine={false} axisLine={false} domain={[0, 24]} />
          <Tooltip content={<CustomTooltip />} />
          <Bar dataKey="hours" fill="url(#uptimeGrad)" radius={[6, 6, 0, 0]}>
            <defs>
              <linearGradient id="uptimeGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#0099ff" />
                <stop offset="100%" stopColor="#00d4aa" />
              </linearGradient>
            </defs>
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

export function FaultHistoryChart() {
  const { faultRecords } = useAppStore();

  const faultCounts: Record<string, number> = {};
  faultRecords.forEach(f => {
    faultCounts[f.faultType] = (faultCounts[f.faultType] || 0) + 1;
  });

  const data = Object.entries(faultCounts).map(([name, count]) => ({ name, count }));

  return (
    <div className="glass-card chart-container fade-in-delay-3">
      <div className="chart-title">⚠️ Fault History Overview</div>
      <ResponsiveContainer width="100%" height={200}>
        <BarChart data={data} layout="vertical">
          <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" horizontal={false} />
          <XAxis type="number" tick={{ fill: '#8ba3b0', fontSize: 10 }} tickLine={false} axisLine={false} />
          <YAxis type="category" dataKey="name" tick={{ fill: '#8ba3b0', fontSize: 10 }} tickLine={false} width={100} />
          <Tooltip content={<CustomTooltip />} />
          <Bar dataKey="count" fill="#7c3aed" radius={[0, 6, 6, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

export function MultiTurbineChart() {
  const { turbines } = useAppStore();

  // Build merged time-series for all turbines using last 10 readings
  const maxLen = Math.min(...turbines.map(t => t.history.length));
  const data = turbines[0].history.slice(-10).map((h, i) => {
    const point: Record<string, any> = {
      time: new Date(h.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };
    turbines.forEach(t => {
      point[t.name] = t.history[t.history.length - 10 + i]?.rpm ?? 0;
    });
    return point;
  });

  const COLORS = ['#00d4aa', '#0099ff', '#7c3aed'];

  return (
    <div className="glass-card chart-container">
      <div className="chart-title">🌐 All Turbines — RPM Comparison</div>
      <ResponsiveContainer width="100%" height={220}>
        <LineChart data={data}>
          <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
          <XAxis dataKey="time" tick={{ fill: '#8ba3b0', fontSize: 10 }} tickLine={false} />
          <YAxis tick={{ fill: '#8ba3b0', fontSize: 10 }} tickLine={false} axisLine={false} />
          <Tooltip content={<CustomTooltip />} />
          <Legend wrapperStyle={{ fontSize: '0.75rem', color: '#8ba3b0' }} />
          {turbines.map((t, i) => (
            <Line key={t.id} type="monotone" dataKey={t.name} stroke={COLORS[i]} strokeWidth={2} dot={false} activeDot={{ r: 4 }} />
          ))}
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
