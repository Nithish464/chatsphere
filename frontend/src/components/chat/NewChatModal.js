import React, { useState } from 'react';
import { useDispatch } from 'react-redux';
import { FiSearch, FiX } from 'react-icons/fi';
import { accessChat } from '../../features/chat/chatSlice';
import api from '../../services/api';
import UserAvatar from '../common/UserAvatar';
import Modal from '../common/Modal';

export default function NewChatModal({ onClose }) {
  const dispatch = useDispatch();
  const [query, setQuery] = useState('');
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);

  const handleSearch = async (e) => {
    const val = e.target.value;
    setQuery(val);
    if (!val.trim()) { setResults([]); return; }
    setLoading(true);
    try {
      const res = await api.get(`/users?search=${val}`);
      setResults(res.data);
    } catch { }
    setLoading(false);
  };

  const handleSelect = async (user) => {
    await dispatch(accessChat(user._id));
    onClose();
  };

  return (
    <Modal title="New Chat" onClose={onClose}>
      <div style={styles.searchWrap}>
        <FiSearch style={styles.searchIcon} size={16} />
        <input
          className="input-base"
          style={{ paddingLeft: 36, height: 42 }}
          placeholder="Search by name or email..."
          value={query}
          onChange={handleSearch}
          autoFocus
        />
      </div>
      <div style={styles.results}>
        {loading && <p style={styles.hint}>Searching...</p>}
        {!loading && query && results.length === 0 && <p style={styles.hint}>No users found</p>}
        {!query && <p style={styles.hint}>Type to search users</p>}
        {results.map(user => (
          <button key={user._id} style={styles.userRow} onClick={() => handleSelect(user)}>
            <div style={{ position: 'relative' }}>
              <UserAvatar user={user} size={42} />
              {user.isOnline && <span className="online-dot" style={{ position: 'absolute', bottom: 0, right: 0 }} />}
            </div>
            <div style={styles.userInfo}>
              <span style={styles.userName}>{user.name}</span>
              <span style={styles.userEmail}>{user.email}</span>
            </div>
            {user.isOnline && <span style={styles.onlineBadge}>Online</span>}
          </button>
        ))}
      </div>
    </Modal>
  );
}

const styles = {
  searchWrap: { position: 'relative', marginBottom: 12 },
  searchIcon: { position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)', pointerEvents: 'none' },
  results: { maxHeight: 360, overflowY: 'auto' },
  hint: { color: 'var(--text-muted)', textAlign: 'center', padding: '24px 0', fontSize: '0.875rem' },
  userRow: { display: 'flex', alignItems: 'center', gap: 12, width: '100%', padding: '10px 8px', borderRadius: 'var(--radius-md)', background: 'none', border: 'none', cursor: 'pointer', transition: 'background 0.15s', textAlign: 'left' },
  userInfo: { flex: 1, minWidth: 0 },
  userName: { display: 'block', fontWeight: 600, fontSize: '0.9375rem', color: 'var(--text-primary)' },
  userEmail: { display: 'block', fontSize: '0.8125rem', color: 'var(--text-muted)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' },
  onlineBadge: { fontSize: '0.6875rem', background: 'rgba(34,197,94,0.15)', color: 'var(--online)', border: '1px solid rgba(34,197,94,0.3)', borderRadius: 'var(--radius-full)', padding: '2px 8px', flexShrink: 0 },
};
