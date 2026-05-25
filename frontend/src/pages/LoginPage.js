import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { login } from '../features/auth/authSlice';
import { FiMail, FiLock, FiEye, FiEyeOff, FiMessageCircle } from 'react-icons/fi';

export default function LoginPage() {
  const [form, setForm] = useState({ email: '', password: '' });
  const [showPw, setShowPw] = useState(false);
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { user, loading } = useSelector((s) => s.auth);

  useEffect(() => { if (user) navigate('/'); }, [user, navigate]);

  const handleSubmit = (e) => {
    e.preventDefault();
    dispatch(login(form));
  };

  return (
    <div style={styles.page}>
      <div style={styles.bg} />
      <div style={styles.card} className="glass fade-in">
        <div style={styles.logo}>
          <div style={styles.logoIcon}>
            <FiMessageCircle size={28} color="white" />
          </div>
          <span style={styles.logoText} className="gradient-text">ChatSphere</span>
        </div>
        <h1 style={styles.title}>Welcome back</h1>
        <p style={styles.subtitle}>Sign in to continue your conversations</p>

        <form onSubmit={handleSubmit} style={styles.form}>
          <div style={styles.field}>
            <label style={styles.label}>Email</label>
            <div style={styles.inputWrap}>
              <FiMail style={styles.inputIcon} size={16} />
              <input
                className="input-base"
                style={{ paddingLeft: '40px' }}
                type="email"
                placeholder="you@example.com"
                value={form.email}
                onChange={e => setForm({ ...form, email: e.target.value })}
                required
              />
            </div>
          </div>
          <div style={styles.field}>
            <label style={styles.label}>Password</label>
            <div style={styles.inputWrap}>
              <FiLock style={styles.inputIcon} size={16} />
              <input
                className="input-base"
                style={{ paddingLeft: '40px', paddingRight: '40px' }}
                type={showPw ? 'text' : 'password'}
                placeholder="••••••••"
                value={form.password}
                onChange={e => setForm({ ...form, password: e.target.value })}
                required
              />
              <button type="button" style={styles.eyeBtn} onClick={() => setShowPw(!showPw)}>
                {showPw ? <FiEyeOff size={16} /> : <FiEye size={16} />}
              </button>
            </div>
          </div>
          <button className="btn btn-primary" type="submit" disabled={loading} style={{ width: '100%', height: 48, marginTop: 8 }}>
            {loading ? 'Signing in...' : 'Sign In'}
          </button>
        </form>

        <div style={styles.demo}>
          <span style={{ color: 'var(--text-muted)', fontSize: '0.8125rem' }}>Demo: </span>
          <code style={styles.demoCode}>demo@chat.com / demo123</code>
        </div>

        <p style={styles.switchText}>
          Don't have an account?{' '}
          <Link to="/register" style={styles.link}>Create one</Link>
        </p>
      </div>
    </div>
  );
}

const styles = {
  page: { minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '20px', background: 'var(--bg-base)', position: 'relative', overflow: 'hidden' },
  bg: { position: 'absolute', inset: 0, background: 'radial-gradient(ellipse at 30% 40%, rgba(124,110,247,0.15) 0%, transparent 60%), radial-gradient(ellipse at 70% 60%, rgba(168,85,247,0.1) 0%, transparent 60%)', pointerEvents: 'none' },
  card: { width: '100%', maxWidth: 420, padding: '40px', borderRadius: 'var(--radius-xl)', position: 'relative', zIndex: 1 },
  logo: { display: 'flex', alignItems: 'center', gap: 12, marginBottom: 28 },
  logoIcon: { width: 48, height: 48, borderRadius: 14, background: 'var(--accent-gradient)', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 4px 20px var(--accent-glow)' },
  logoText: { fontSize: '1.5rem', fontWeight: 800, fontFamily: "'Space Grotesk', sans-serif" },
  title: { fontSize: '1.625rem', fontWeight: 700, marginBottom: 6 },
  subtitle: { color: 'var(--text-secondary)', fontSize: '0.9375rem', marginBottom: 28 },
  form: { display: 'flex', flexDirection: 'column', gap: 16 },
  field: { display: 'flex', flexDirection: 'column', gap: 6 },
  label: { fontSize: '0.875rem', fontWeight: 500, color: 'var(--text-secondary)' },
  inputWrap: { position: 'relative' },
  inputIcon: { position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)', pointerEvents: 'none' },
  eyeBtn: { position: 'absolute', right: 12, top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)', display: 'flex', alignItems: 'center' },
  demo: { marginTop: 16, padding: '10px 14px', background: 'var(--bg-elevated)', borderRadius: 'var(--radius-md)', textAlign: 'center' },
  demoCode: { fontSize: '0.8125rem', color: 'var(--text-accent)', background: 'none' },
  switchText: { textAlign: 'center', marginTop: 20, color: 'var(--text-secondary)', fontSize: '0.9375rem' },
  link: { color: 'var(--accent-secondary)', textDecoration: 'none', fontWeight: 600 },
};
