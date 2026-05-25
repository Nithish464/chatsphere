import React from 'react';

const COLORS = [
  'linear-gradient(135deg, #7c6ef7, #a855f7)',
  'linear-gradient(135deg, #06b6d4, #7c6ef7)',
  'linear-gradient(135deg, #ec4899, #f97316)',
  'linear-gradient(135deg, #10b981, #06b6d4)',
  'linear-gradient(135deg, #f59e0b, #ef4444)',
  'linear-gradient(135deg, #8b5cf6, #ec4899)',
];

function getInitials(name) {
  if (!name) return '?';
  const parts = name.trim().split(' ');
  if (parts.length === 1) return parts[0][0].toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

function getColor(name) {
  if (!name) return COLORS[0];
  let hash = 0;
  for (let i = 0; i < name.length; i++) hash = name.charCodeAt(i) + ((hash << 5) - hash);
  return COLORS[Math.abs(hash) % COLORS.length];
}

export default function UserAvatar({ user, size = 40, style = {} }) {
  const name = user?.name || '';
  const avatarUrl = user?.avatar?.url;

  return avatarUrl ? (
    <img
      src={avatarUrl}
      alt={name}
      className="avatar"
      style={{ width: size, height: size, ...style }}
    />
  ) : (
    <div
      style={{
        width: size,
        height: size,
        borderRadius: '50%',
        background: getColor(name),
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        color: 'white',
        fontWeight: 700,
        fontSize: size * 0.38,
        flexShrink: 0,
        userSelect: 'none',
        ...style,
      }}
    >
      {getInitials(name)}
    </div>
  );
}
