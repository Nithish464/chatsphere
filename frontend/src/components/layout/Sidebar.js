import React, { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { FiSearch, FiEdit, FiUsers, FiBell, FiLogOut, FiSettings, FiMessageCircle } from 'react-icons/fi';
import { logout } from '../../features/auth/authSlice';
import { setSelectedChat, clearNotifications, accessChat } from '../../features/chat/chatSlice';
import { clearMessages } from '../../features/chat/messageSlice';
import ChatList from '../chat/ChatList';
import NewChatModal from '../chat/NewChatModal';
import NewGroupModal from '../chat/NewGroupModal';
import ProfileModal from '../common/ProfileModal';
import UserAvatar from '../common/UserAvatar';

export default function Sidebar() {
  const dispatch = useDispatch();
  const { user } = useSelector((s) => s.auth);
  const { notification } = useSelector((s) => s.chat);
  const [search, setSearch] = useState('');
  const [showNewChat, setShowNewChat] = useState(false);
  const [showNewGroup, setShowNewGroup] = useState(false);
  const [showProfile, setShowProfile] = useState(false);

  const handleLogout = () => {
    dispatch(logout());
  };

  return (
    <div style={styles.wrap}>
      {/* Header */}
      <div style={styles.header}>
        <div style={styles.brand}>
          <div style={styles.brandIcon}><FiMessageCircle size={20} color="white" /></div>
          <span style={styles.brandName} className="gradient-text">ChatSphere</span>
        </div>
        <div style={styles.headerActions}>
          {notification.length > 0 && (
            <div style={styles.notifBtn}>
              <FiBell size={18} />
              <span className="badge badge-primary" style={{ position: 'absolute', top: 2, right: 2 }}>{notification.length}</span>
            </div>
          )}
          <button className="btn-icon btn" title="New Group" onClick={() => setShowNewGroup(true)}>
            <FiUsers size={18} />
          </button>
          <button className="btn-icon btn" title="New Chat" onClick={() => setShowNewChat(true)}>
            <FiEdit size={18} />
          </button>
        </div>
      </div>

      {/* Search */}
      <div style={styles.searchWrap}>
        <FiSearch style={styles.searchIcon} size={16} />
        <input
          className="input-base"
          style={{ paddingLeft: '38px', height: 40, fontSize: '0.875rem' }}
          placeholder="Search chats..."
          value={search}
          onChange={e => setSearch(e.target.value)}
        />
      </div>

      {/* Chat list */}
      <div style={styles.listWrap}>
        <ChatList searchQuery={search} />
      </div>

      {/* Footer */}
      <div style={styles.footer}>
        <button style={styles.userBtn} onClick={() => setShowProfile(true)}>
          <UserAvatar user={user} size={36} />
          <div style={styles.userInfo}>
            <span style={styles.userName}>{user?.name}</span>
            <span style={styles.userStatus}>
              <span style={styles.onlineDot} />
              Online
            </span>
          </div>
        </button>
        <div style={styles.footerActions}>
          <button className="btn-icon btn" title="Settings"><FiSettings size={17} /></button>
          <button className="btn-icon btn" title="Logout" onClick={handleLogout}>
            <FiLogOut size={17} />
          </button>
        </div>
      </div>

      {showNewChat && <NewChatModal onClose={() => setShowNewChat(false)} />}
      {showNewGroup && <NewGroupModal onClose={() => setShowNewGroup(false)} />}
      {showProfile && <ProfileModal onClose={() => setShowProfile(false)} />}
    </div>
  );
}

const styles = {
  wrap: { display: 'flex', flexDirection: 'column', height: '100%' },
  header: { display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '16px 16px 12px', flexShrink: 0 },
  brand: { display: 'flex', alignItems: 'center', gap: 10 },
  brandIcon: { width: 36, height: 36, borderRadius: 10, background: 'var(--accent-gradient)', display: 'flex', alignItems: 'center', justifyContent: 'center' },
  brandName: { fontSize: '1.125rem', fontWeight: 800, fontFamily: "'Space Grotesk', sans-serif" },
  headerActions: { display: 'flex', alignItems: 'center', gap: 4 },
  notifBtn: { position: 'relative', display: 'flex', alignItems: 'center', justifyContent: 'center', width: 36, height: 36, color: 'var(--text-secondary)' },
  searchWrap: { padding: '0 12px 12px', position: 'relative', flexShrink: 0 },
  searchIcon: { position: 'absolute', left: 24, top: '50%', transform: 'translateY(-55%)', color: 'var(--text-muted)', pointerEvents: 'none' },
  listWrap: { flex: 1, overflowY: 'auto', padding: '0 8px' },
  footer: { padding: '12px', borderTop: '1px solid var(--bg-hover)', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexShrink: 0, background: 'var(--bg-surface)' },
  userBtn: { display: 'flex', alignItems: 'center', gap: 10, background: 'none', border: 'none', cursor: 'pointer', padding: '4px 8px', borderRadius: 'var(--radius-md)', flex: 1, textAlign: 'left', transition: 'background 0.2s' },
  userInfo: { display: 'flex', flexDirection: 'column' },
  userName: { fontSize: '0.875rem', fontWeight: 600, color: 'var(--text-primary)' },
  userStatus: { display: 'flex', alignItems: 'center', gap: 4, fontSize: '0.75rem', color: 'var(--online)' },
  onlineDot: { width: 7, height: 7, borderRadius: '50%', background: 'var(--online)' },
  footerActions: { display: 'flex', gap: 2 },
};
