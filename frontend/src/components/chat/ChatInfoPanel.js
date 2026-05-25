import React, { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { FiX, FiUsers, FiEdit2, FiUserPlus, FiUserMinus, FiTrash2 } from 'react-icons/fi';
import { updateGroup, addMember, removeMember } from '../../features/chat/chatSlice';
import UserAvatar from '../common/UserAvatar';
import api from '../../services/api';
import { format } from 'date-fns';

export default function ChatInfoPanel({ onClose }) {
  const dispatch = useDispatch();
  const { selectedChat } = useSelector((s) => s.chat);
  const { user } = useSelector((s) => s.auth);
  const [editing, setEditing] = useState(false);
  const [groupName, setGroupName] = useState(selectedChat?.chatName || '');
  const [addQuery, setAddQuery] = useState('');
  const [addResults, setAddResults] = useState([]);

  if (!selectedChat) return null;
  const isAdmin = selectedChat.groupAdmin?._id === user._id;
  const other = !selectedChat.isGroupChat ? selectedChat.users?.find(u => u._id !== user._id) : null;

  const handleUpdateGroup = async () => {
    await dispatch(updateGroup({ id: selectedChat._id, data: { chatName: groupName } }));
    setEditing(false);
  };

  const handleAddSearch = async (e) => {
    const val = e.target.value;
    setAddQuery(val);
    if (!val.trim()) { setAddResults([]); return; }
    const res = await api.get(`/users?search=${val}`);
    const existing = selectedChat.users.map(u => u._id);
    setAddResults(res.data.filter(u => !existing.includes(u._id)));
  };

  const handleAddMember = async (userId) => {
    await dispatch(addMember({ chatId: selectedChat._id, userId }));
    setAddQuery(''); setAddResults([]);
  };

  const handleRemoveMember = async (userId) => {
    await dispatch(removeMember({ chatId: selectedChat._id, userId }));
  };

  return (
    <div style={styles.overlay} onClick={e => { if (e.target === e.currentTarget) onClose(); }}>
      <div style={styles.panel} className="glass">
        <div style={styles.header}>
          <h3 style={styles.title}>{selectedChat.isGroupChat ? 'Group Info' : 'Contact Info'}</h3>
          <button className="btn-icon btn" onClick={onClose}><FiX size={18} /></button>
        </div>

        <div style={styles.body}>
          {/* Avatar + Name */}
          <div style={styles.heroSection}>
            {selectedChat.isGroupChat ? (
              <div style={styles.groupAvatar}><FiUsers size={32} color="white" /></div>
            ) : (
              <div style={{ position: 'relative', display: 'inline-block' }}>
                <UserAvatar user={other} size={80} />
                {other?.isOnline && <span className="online-dot" style={{ position: 'absolute', bottom: 3, right: 3, width: 14, height: 14 }} />}
              </div>
            )}
            {editing ? (
              <div style={styles.editNameWrap}>
                <input className="input-base" value={groupName} onChange={e => setGroupName(e.target.value)} style={{ textAlign: 'center' }} autoFocus />
                <div style={{ display: 'flex', gap: 6 }}>
                  <button className="btn btn-ghost" style={{ fontSize: '0.8125rem' }} onClick={() => setEditing(false)}>Cancel</button>
                  <button className="btn btn-primary" style={{ fontSize: '0.8125rem', padding: '6px 14px' }} onClick={handleUpdateGroup}>Save</button>
                </div>
              </div>
            ) : (
              <div style={styles.nameWrap}>
                <h2 style={styles.name}>{selectedChat.isGroupChat ? selectedChat.chatName : other?.name}</h2>
                {selectedChat.isGroupChat && isAdmin && (
                  <button className="btn-icon btn" onClick={() => setEditing(true)}><FiEdit2 size={15} /></button>
                )}
              </div>
            )}
            {!selectedChat.isGroupChat && (
              <p style={styles.status}>{other?.isOnline ? '🟢 Online' : other?.lastSeen ? `Last seen ${format(new Date(other.lastSeen), 'MMM d, HH:mm')}` : 'Offline'}</p>
            )}
            {other?.bio && <p style={styles.bio}>{other.bio}</p>}
          </div>

          {selectedChat.isGroupChat && (
            <>
              {/* Members */}
              <div style={styles.section}>
                <p style={styles.sectionTitle}>{selectedChat.users?.length} Members</p>
                <div style={styles.memberList}>
                  {selectedChat.users?.map(u => (
                    <div key={u._id} style={styles.memberRow}>
                      <div style={{ position: 'relative' }}>
                        <UserAvatar user={u} size={38} />
                        {u.isOnline && <span className="online-dot" style={{ position: 'absolute', bottom: 0, right: 0 }} />}
                      </div>
                      <div style={{ flex: 1 }}>
                        <p style={styles.memberName}>{u.name} {u._id === user._id && <span style={styles.you}>(You)</span>}</p>
                        {selectedChat.groupAdmin?._id === u._id && <span style={styles.adminBadge}>Admin</span>}
                      </div>
                      {isAdmin && u._id !== user._id && (
                        <button className="btn-icon btn" style={{ color: 'var(--danger)' }} onClick={() => handleRemoveMember(u._id)} title="Remove">
                          <FiUserMinus size={15} />
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              </div>

              {/* Add member */}
              {isAdmin && (
                <div style={styles.section}>
                  <p style={styles.sectionTitle}>Add Members</p>
                  <input className="input-base" placeholder="Search users..." value={addQuery} onChange={handleAddSearch} style={{ fontSize: '0.875rem', height: 38 }} />
                  {addResults.map(u => (
                    <div key={u._id} style={{ ...styles.memberRow, marginTop: 6 }}>
                      <UserAvatar user={u} size={34} />
                      <span style={{ flex: 1, fontSize: '0.875rem', fontWeight: 500 }}>{u.name}</span>
                      <button className="btn btn-primary" style={{ fontSize: '0.75rem', padding: '4px 10px' }} onClick={() => handleAddMember(u._id)}>Add</button>
                    </div>
                  ))}
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}

const styles = {
  overlay: { position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', backdropFilter: 'blur(4px)', zIndex: 500, display: 'flex', justifyContent: 'flex-end' },
  panel: { width: 340, height: '100%', overflowY: 'auto', borderLeft: '1px solid var(--bg-hover)', display: 'flex', flexDirection: 'column' },
  header: { display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '16px 16px 12px', borderBottom: '1px solid var(--bg-hover)', flexShrink: 0 },
  title: { fontSize: '1rem', fontWeight: 700, margin: 0 },
  body: { padding: 16, overflowY: 'auto' },
  heroSection: { display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 10, padding: '16px 0 20px', borderBottom: '1px solid var(--bg-hover)', marginBottom: 16 },
  groupAvatar: { width: 80, height: 80, borderRadius: '50%', background: 'var(--accent-gradient)', display: 'flex', alignItems: 'center', justifyContent: 'center' },
  nameWrap: { display: 'flex', alignItems: 'center', gap: 8 },
  name: { fontSize: '1.125rem', fontWeight: 700, margin: 0 },
  editNameWrap: { display: 'flex', flexDirection: 'column', gap: 8, width: '100%', padding: '0 16px' },
  status: { fontSize: '0.875rem', color: 'var(--text-secondary)' },
  bio: { fontSize: '0.875rem', color: 'var(--text-muted)', textAlign: 'center', padding: '0 16px' },
  section: { marginBottom: 16 },
  sectionTitle: { fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: 10 },
  memberList: { display: 'flex', flexDirection: 'column', gap: 4 },
  memberRow: { display: 'flex', alignItems: 'center', gap: 10, padding: '6px 4px', borderRadius: 'var(--radius-md)' },
  memberName: { fontSize: '0.875rem', fontWeight: 600, margin: 0 },
  you: { color: 'var(--text-muted)', fontWeight: 400 },
  adminBadge: { fontSize: '0.6875rem', background: 'rgba(124,110,247,0.15)', color: 'var(--accent-secondary)', border: '1px solid rgba(124,110,247,0.3)', borderRadius: 'var(--radius-full)', padding: '1px 7px' },
};
