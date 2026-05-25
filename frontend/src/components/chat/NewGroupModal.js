import React, { useState } from 'react';
import { useDispatch } from 'react-redux';
import { FiSearch, FiX } from 'react-icons/fi';
import { createGroupChat } from '../../features/chat/chatSlice';
import api from '../../services/api';
import UserAvatar from '../common/UserAvatar';
import Modal from '../common/Modal';

export default function NewGroupModal({ onClose }) {
  const dispatch = useDispatch();
  const [groupName, setGroupName] = useState('');
  const [query, setQuery] = useState('');
  const [results, setResults] = useState([]);
  const [selected, setSelected] = useState([]);
  const [loading, setLoading] = useState(false);

  const handleSearch = async (e) => {
    const val = e.target.value;
    setQuery(val);
    if (!val.trim()) { setResults([]); return; }
    setLoading(true);
    try {
      const res = await api.get(`/users?search=${val}`);
      setResults(res.data.filter(u => !selected.find(s => s._id === u._id)));
    } catch { }
    setLoading(false);
  };

  const addUser = (user) => {
    setSelected(prev => [...prev, user]);
    setResults(prev => prev.filter(u => u._id !== user._id));
    setQuery('');
  };

  const removeUser = (userId) => setSelected(prev => prev.filter(u => u._id !== userId));

  const handleCreate = async () => {
    if (!groupName.trim() || selected.length < 2) return;
    const fd = new FormData();
    fd.append('chatName', groupName);
    fd.append('users', JSON.stringify(selected.map(u => u._id)));
    await dispatch(createGroupChat(fd));
    onClose();
  };

  return (
    <Modal title="New Group" onClose={onClose}>
      <input
        className="input-base"
        placeholder="Group name"
        value={groupName}
        onChange={e => setGroupName(e.target.value)}
        style={{ marginBottom: 12 }}
        autoFocus
      />

      {selected.length > 0 && (
        <div style={styles.selectedWrap}>
          {selected.map(u => (
            <div key={u._id} style={styles.chip}>
              <UserAvatar user={u} size={22} />
              <span style={styles.chipName}>{u.name.split(' ')[0]}</span>
              <button style={styles.chipRemove} onClick={() => removeUser(u._id)}><FiX size={12} /></button>
            </div>
          ))}
        </div>
      )}

      <div style={styles.searchWrap}>
        <FiSearch style={styles.searchIcon} size={16} />
        <input
          className="input-base"
          style={{ paddingLeft: 36, height: 40 }}
          placeholder="Search users to add..."
          value={query}
          onChange={handleSearch}
        />
      </div>

      <div style={styles.results}>
        {loading && <p style={styles.hint}>Searching...</p>}
        {!loading && query && results.length === 0 && <p style={styles.hint}>No users found</p>}
        {results.map(user => (
          <button key={user._id} style={styles.userRow} onClick={() => addUser(user)}>
            <UserAvatar user={user} size={38} />
            <div>
              <span style={styles.userName}>{user.name}</span>
              <span style={styles.userEmail}>{user.email}</span>
            </div>
          </button>
        ))}
      </div>

      <div style={styles.footer}>
        <span style={styles.count}>{selected.length} member{selected.length !== 1 ? 's' : ''} selected</span>
        <button
          className="btn btn-primary"
          onClick={handleCreate}
          disabled={!groupName.trim() || selected.length < 2}
          style={{ padding: '8px 20px' }}
        >
          Create Group
        </button>
      </div>
    </Modal>
  );
}

const styles = {
  selectedWrap: { display: 'flex', flexWrap: 'wrap', gap: 6, marginBottom: 12, padding: '8px', background: 'var(--bg-elevated)', borderRadius: 'var(--radius-md)' },
  chip: { display: 'flex', alignItems: 'center', gap: 5, background: 'rgba(124,110,247,0.15)', border: '1px solid rgba(124,110,247,0.3)', borderRadius: 'var(--radius-full)', padding: '3px 8px 3px 4px' },
  chipName: { fontSize: '0.8125rem', color: 'var(--text-primary)', fontWeight: 500 },
  chipRemove: { background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', padding: 0 },
  searchWrap: { position: 'relative', marginBottom: 8 },
  searchIcon: { position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)', pointerEvents: 'none' },
  results: { maxHeight: 240, overflowY: 'auto', marginBottom: 12 },
  hint: { color: 'var(--text-muted)', textAlign: 'center', padding: '16px 0', fontSize: '0.875rem' },
  userRow: { display: 'flex', alignItems: 'center', gap: 10, width: '100%', padding: '8px', borderRadius: 'var(--radius-md)', background: 'none', border: 'none', cursor: 'pointer', textAlign: 'left', transition: 'background 0.15s' },
  userName: { display: 'block', fontWeight: 600, fontSize: '0.9rem', color: 'var(--text-primary)' },
  userEmail: { display: 'block', fontSize: '0.8rem', color: 'var(--text-muted)' },
  footer: { display: 'flex', alignItems: 'center', justifyContent: 'space-between', paddingTop: 12, borderTop: '1px solid var(--bg-hover)' },
  count: { fontSize: '0.8125rem', color: 'var(--text-muted)' },
};
