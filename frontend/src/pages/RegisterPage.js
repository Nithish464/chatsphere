import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { register } from '../features/auth/authSlice';
import { FiUser, FiMail, FiLock, FiEye, FiEyeOff, FiMessageCircle } from 'react-icons/fi';

export default function RegisterPage() {
  const [form, setForm] = useState({ name: '', email: '', password: '', confirm: '' });
  const [showPw, setShowPw] = useState(false);
  const [err, setErr] = useState('');
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { user, loading } = useSelector((s) => s.auth);

  useEffect(() => { if (user) navigate('/'); }, [user, navigate]);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (form.password !== form.confirm) { setErr('Passwords do not match'); return; }
    if (form.password.length < 6) { setErr('Password must be at least 6 characters'); return; }
    setErr('');
    dispatch(register({ name: form.name, email: form.email, password: form.password }));
  };

  return (
    <div style={styles.page}>
      <div style={styles.bg} />
      <div style={styles.card} className="glass fade-in">
        <div style={styles.logo}>
          <div style={styles.logoIcon}><FiMessageCircle size={28} color="white" /></div>
          <span style={styles.logoText} className="gradient-text">ChatSphere</span>
        </div>
        <h1 style={styles.title}>Create account</h1>
        <p style={styles.subtitle}>Join the conversation today</p>

        <form onSubmit={handleSubmit} style={styles.form}>
          {err && <div style={styles.error}>{err}</div>}
          {[
            { key: 'name', icon: <FiUser size={16} />, type: 'text', placeholder: 'Your full name' },
            { key: 'email', icon: <FiMail size={16} />, type: 'email', placeholder: 'you@example.com' },
            { key: 'password', icon: <FiLock size={16} />, type: showPw ? 'text' : 'password', placeholder: '••••••••' },
            { key: 'confirm', icon: <FiLock size={16} />, type: showPw ? 'text' : 'password', placeholder: 'Confirm password' },
          ].map(({ key, icon, type, placeholder }) => (
            <div key={key} style={styles.field}>
              <label style={styles.label}>{key.charAt(0).toUpperCase() + key.slice(1).replace('confirm', 'Confirm Password')}</label>
              <div style={styles.inputWrap}>
                <span style={styles.inputIcon}>{icon}</span>
                <input
                  className="input-base"
                  style={{ paddingLeft: '40px', paddingRight: key === 'password' ? '40px' : undefined }}
                  type={type}
                  placeholder={placeholder}
                  value={form[key]}
                  onChange={e => setForm({ ...form, [key]: e.target.value })}
                  required
                />
                {key === 'password' && (
                  <button type="button" style={styles.eyeBtn} onClick={() => setShowPw(!showPw)}>
                    {showPw ? <FiEyeOff size={16} /> : <FiEye size={16} />}
                  </button>
                )}
              </div>
            </div>
          ))}
          <button className="btn btn-primary" type="submit" disabled={loading} style={{ width: '100%', height: 48, marginTop: 8 }}>
            {loading ? 'Creating account...' : 'Create Account'}
          </button>
        </form>

        <p style={styles.switchText}>
          Already have an account?{' '}
          <Link to="/login" style={styles.link}>Sign in</Link>
        </p>
      </div>
    </div>
  );
}

const styles = {
  page: { minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '20px', background: 'var(--bg-base)', position: 'relative', overflow: 'hidden' },
  bg: { position: 'absolute', inset: 0, background: 'radial-gradient(ellipse at 70% 30%, rgba(124,110,247,0.15) 0%, transparent 60%), radial-gradient(ellipse at 30% 70%, rgba(168,85,247,0.1) 0%, transparent 60%)', pointerEvents: 'none' },
  card: { width: '100%', maxWidth: 420, padding: '40px', borderRadius: 'var(--radius-xl)', position: 'relative', zIndex: 1 },
  logo: { display: 'flex', alignItems: 'center', gap: 12, marginBottom: 28 },
  logoIcon: { width: 48, height: 48, borderRadius: 14, background: 'var(--accent-gradient)', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 4px 20px var(--accent-glow)' },
  logoText: { fontSize: '1.5rem', fontWeight: 800, fontFamily: "'Space Grotesk', sans-serif" },
  title: { fontSize: '1.625rem', fontWeight: 700, marginBottom: 6 },
  subtitle: { color: 'var(--text-secondary)', fontSize: '0.9375rem', marginBottom: 28 },
  form: { display: 'flex', flexDirection: 'column', gap: 14 },
  field: { display: 'flex', flexDirection: 'column', gap: 6 },
  label: { fontSize: '0.875rem', fontWeight: 500, color: 'var(--text-secondary)' },
  inputWrap: { position: 'relative' },
  inputIcon: { position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)', pointerEvents: 'none', display: 'flex' },
  eyeBtn: { position: 'absolute', right: 12, top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)', display: 'flex', alignItems: 'center' },
  error: { background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.3)', color: '#f87171', padding: '10px 14px', borderRadius: 'var(--radius-md)', fontSize: '0.875rem' },
  switchText: { textAlign: 'center', marginTop: 20, color: 'var(--text-secondary)', fontSize: '0.9375rem' },
  link: { color: 'var(--accent-secondary)', textDecoration: 'none', fontWeight: 600 },
};
