import React, { useState } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { FiPhone, FiVideo, FiSearch, FiMoreVertical, FiArrowLeft, FiUsers, FiInfo } from 'react-icons/fi';
import { setSelectedChat } from '../../features/chat/chatSlice';
import { clearMessages } from '../../features/chat/messageSlice';
import UserAvatar from '../common/UserAvatar';
import SearchMessagesPanel from './SearchMessagesPanel';
import ChatInfoPanel from './ChatInfoPanel';
import { formatDistanceToNow } from 'date-fns';

export default function ChatHeader() {
  const dispatch = useDispatch();
  const { selectedChat, typing } = useSelector((s) => s.chat);
  const { user } = useSelector((s) => s.auth);
  const [showSearch, setShowSearch] = useState(false);
  const [showInfo, setShowInfo] = useState(false);

  if (!selectedChat) return null;

  const other = selectedChat.isGroupChat ? null : selectedChat.users?.find(u => u._id !== user._id);
  const chatName = selectedChat.isGroupChat ? selectedChat.chatName : other?.name;
  const chatTyping = typing[selectedChat._id];
  const typingUsers = chatTyping ? Object.values(chatTyping) : [];
  const isOnline = !selectedChat.isGroupChat && other?.isOnline;
  const lastSeen = !selectedChat.isGroupChat && other?.lastSeen;

  const statusText = typingUsers.length > 0
    ? selectedChat.isGroupChat
      ? `${typingUsers[0]} is typing...`
      : 'typing...'
    : selectedChat.isGroupChat
      ? `${selectedChat.users?.length} members`
      : isOnline
        ? 'Online'
        : lastSeen
          ? `Last seen ${formatDistanceToNow(new Date(lastSeen), { addSuffix: true })}`
          : 'Offline';

  const statusColor = typingUsers.length > 0 ? 'var(--accent-secondary)' : isOnline ? 'var(--online)' : 'var(--text-muted)';

  return (
    <>
      <div style={styles.header}>
        <div style={styles.left}>
          <button className="btn-icon btn" onClick={() => { dispatch(setSelectedChat(null)); dispatch(clearMessages()); }} style={{ marginRight: 4 }}>
            <FiArrowLeft size={18} />
          </button>
          <button style={styles.avatarBtn} onClick={() => setShowInfo(true)}>
            {selectedChat.isGroupChat ? (
              <div style={styles.groupAvatar}><FiUsers size={20} color="white" /></div>
            ) : (
              <div style={{ position: 'relative' }}>
                <UserAvatar user={other} size={40} />
                {isOnline && <span className="online-dot" style={{ position: 'absolute', bottom: 0, right: 0 }} />}
              </div>
            )}
          </button>
          <div style={styles.info}>
            <span style={styles.name}>{chatName}</span>
            <span style={{ ...styles.status, color: statusColor }}>
              {typingUsers.length > 0 && (
                <span style={styles.typingDots}>
                  {[0,1,2].map(i => <span key={i} className="typing-dot" style={{ animationDelay: `${i * 0.2}s` }} />)}
                </span>
              )}
              {statusText}
            </span>
          </div>
        </div>
        <div style={styles.actions}>
          <button className="btn-icon btn" title="Search" onClick={() => setShowSearch(!showSearch)}><FiSearch size={18} /></button>
          <button className="btn-icon btn" title="Voice call"><FiPhone size={18} /></button>
          <button className="btn-icon btn" title="Video call"><FiVideo size={18} /></button>
          <button className="btn-icon btn" title="Info" onClick={() => setShowInfo(true)}><FiInfo size={18} /></button>
        </div>
      </div>
      {showSearch && <SearchMessagesPanel onClose={() => setShowSearch(false)} />}
      {showInfo && <ChatInfoPanel onClose={() => setShowInfo(false)} />}
    </>
  );
}

const styles = {
  header: { display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '12px 16px', borderBottom: '1px solid var(--bg-hover)', background: 'var(--bg-surface)', flexShrink: 0, backdropFilter: 'blur(12px)', zIndex: 10 },
  left: { display: 'flex', alignItems: 'center', gap: 10 },
  avatarBtn: { background: 'none', border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center' },
  groupAvatar: { width: 40, height: 40, borderRadius: '50%', background: 'var(--accent-gradient)', display: 'flex', alignItems: 'center', justifyContent: 'center' },
  info: { display: 'flex', flexDirection: 'column' },
  name: { fontSize: '0.9375rem', fontWeight: 700, color: 'var(--text-primary)' },
  status: { fontSize: '0.75rem', display: 'flex', alignItems: 'center', gap: 5 },
  typingDots: { display: 'inline-flex', gap: 3, alignItems: 'center' },
  actions: { display: 'flex', gap: 2 },
};
