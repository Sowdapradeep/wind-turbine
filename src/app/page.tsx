'use client';
import { useState } from 'react';
import { useAppStore } from '@/lib/store';
import { useRouter } from 'next/navigation';

export default function LoginPage() {
  const login = useAppStore(s => s.login);
  const router = useRouter();
  const [email, setEmail] = useState('admin@windtech.io');
  const [password, setPassword] = useState('admin123');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const ROLES = [
    { label: 'Admin', email: 'admin@windtech.io', pass: 'admin123', icon: '🛡️' },
    { label: 'Operator', email: 'operator@windtech.io', pass: 'oper123', icon: '⚙️' },
    { label: 'Technician', email: 'technician@windtech.io', pass: 'tech123', icon: '🔧' },
  ];

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    await new Promise(r => setTimeout(r, 800));
    const ok = login(email, password);
    if (ok) {
      router.push('/dashboard');
    } else {
      setError('Invalid credentials. Try the demo accounts below.');
      setLoading(false);
    }
  };

  return (
    <div className="login-page">
      {/* Animated background orbs */}
      <div style={{ position: 'fixed', inset: 0, overflow: 'hidden', pointerEvents: 'none', zIndex: 0 }}>
        {[...Array(6)].map((_, i) => (
          <div key={i} style={{
            position: 'absolute',
            borderRadius: '50%',
            background: i % 2 === 0 ? 'rgba(0,212,170,0.06)' : 'rgba(0,153,255,0.06)',
            width: `${200 + i * 80}px`, height: `${200 + i * 80}px`,
            left: `${[10,60,30,70,5,80][i]}%`, top: `${[20,60,75,10,50,35][i]}%`,
            filter: 'blur(40px)',
            animation: `pulse-green ${3 + i}s ease-in-out infinite alternate`,
          }} />
        ))}
      </div>

      <div className="login-card fade-in" style={{ position: 'relative', zIndex: 1 }}>
        <div className="login-logo">
          <div className="login-icon">🌬️</div>
          <div className="login-title">WindCore</div>
          <div className="login-sub">Intelligent IoT Turbine Control Platform</div>
        </div>

        {/* Quick Role Select */}
        <div style={{ marginBottom: '1.5rem' }}>
          <div className="input-label" style={{ marginBottom: '0.6rem', textAlign: 'center' }}>Quick Login — Select Role</div>
          <div className="login-roles" style={{ justifyContent: 'center' }}>
            {ROLES.map(r => (
              <button key={r.label} type="button"
                className={`role-chip ${email === r.email ? 'active' : ''}`}
                onClick={() => { setEmail(r.email); setPassword(r.pass); setError(''); }}>
                {r.icon} {r.label}
              </button>
            ))}
          </div>
        </div>

        <form onSubmit={handleLogin} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <div>
            <label className="input-label">Email Address</label>
            <input className="input-field" type="email" value={email}
              onChange={e => setEmail(e.target.value)} placeholder="email@windtech.io" required />
          </div>
          <div>
            <label className="input-label">Password</label>
            <input className="input-field" type="password" value={password}
              onChange={e => setPassword(e.target.value)} placeholder="••••••••" required />
          </div>

          {error && (
            <div style={{ background: 'rgba(255,77,109,0.1)', border: '1px solid rgba(255,77,109,0.3)', borderRadius: '8px', padding: '0.75rem', fontSize: '0.8rem', color: '#ff4d6d' }}>
              ⚠️ {error}
            </div>
          )}

          <button className="btn btn-primary" type="submit" disabled={loading}
            style={{ padding: '0.85rem', fontSize: '0.95rem', marginTop: '0.5rem', width: '100%' }}>
            {loading ? (
              <><span style={{ display: 'inline-block', animation: 'spin 0.8s linear infinite', marginRight: '8px' }}>⟳</span>Authenticating...</>
            ) : '🚀 Sign In to WindCore'}
          </button>
        </form>

        {/* Demo credentials */}
        <div style={{ marginTop: '1.5rem', padding: '1rem', background: 'rgba(0,212,170,0.06)', borderRadius: '10px', border: '1px solid rgba(0,212,170,0.15)' }}>
          <div style={{ fontSize: '0.7rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.1em', color: 'var(--primary)', marginBottom: '0.6rem' }}>
            🔑 Demo Credentials
          </div>
          {ROLES.map(r => (
            <div key={r.label} style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', marginBottom: '0.2rem' }}>
              <span style={{ color: 'var(--text-primary)', fontWeight: 600 }}>{r.email}</span> / <code style={{ color: 'var(--primary)' }}>{r.pass}</code>
            </div>
          ))}
        </div>

        <div style={{ textAlign: 'center', marginTop: '1rem', fontSize: '0.7rem', color: 'var(--text-muted)' }}>
          🔒 Secured with role-based access control • WindCore v2.0
        </div>
      </div>
    </div>
  );
}
