import React from 'react';
import { FiMessageCircle, FiLock, FiZap } from 'react-icons/fi';

export default function NoChatSelected() {
  return (
    <div style={styles.wrap}>
      <div style={styles.bg} />
      <div style={styles.content}>
        <div style={styles.iconWrap}>
          <FiMessageCircle size={48} color="white" />
          <div style={styles.iconGlow} />
        </div>
        <h2 style={styles.title} className="gradient-text">ChatSphere</h2>
        <p style={styles.subtitle}>Select a conversation to start messaging</p>
        <div style={styles.features}>
          {[
            { icon: '🔒', text: 'End-to-end encrypted' },
            { icon: '⚡', text: 'Real-time messaging' },
            { icon: '🌍', text: 'Works everywhere' },
          ].map((f, i) => (
            <div key={i} style={styles.feature}>
              <span>{f.icon}</span>
              <span style={styles.featureText}>{f.text}</span>
            </div>
          ))}
        </div>
      </div>
      <p style={styles.footer}>ChatSphere — Stay Connected</p>
    </div>
  );
}

const styles = {
  wrap: { flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', position: 'relative', overflow: 'hidden' },
  bg: { position: 'absolute', inset: 0, background: 'radial-gradient(ellipse at center, rgba(124,110,247,0.08) 0%, transparent 70%)', pointerEvents: 'none' },
  content: { display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 16, zIndex: 1 },
  iconWrap: { position: 'relative', width: 96, height: 96, borderRadius: 28, background: 'var(--accent-gradient)', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 8px 40px var(--accent-glow)', marginBottom: 8 },
  iconGlow: { position: 'absolute', inset: -4, borderRadius: 32, background: 'var(--accent-gradient)', opacity: 0.2, filter: 'blur(12px)', zIndex: -1 },
  title: { fontSize: '2rem', fontWeight: 800, fontFamily: "'Space Grotesk', sans-serif", margin: 0 },
  subtitle: { color: 'var(--text-secondary)', fontSize: '1rem', margin: 0 },
  features: { display: 'flex', gap: 12, marginTop: 8, flexWrap: 'wrap', justifyContent: 'center' },
  feature: { display: 'flex', alignItems: 'center', gap: 6, background: 'var(--bg-elevated)', border: '1px solid var(--bg-hover)', borderRadius: 'var(--radius-full)', padding: '6px 14px' },
  featureText: { fontSize: '0.8125rem', color: 'var(--text-secondary)' },
  footer: { position: 'absolute', bottom: 20, color: 'var(--text-muted)', fontSize: '0.75rem', zIndex: 1 },
};
