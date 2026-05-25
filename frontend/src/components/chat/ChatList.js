import React from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { setSelectedChat, clearNotifications } from '../../features/chat/chatSlice';
import { clearMessages, fetchMessages } from '../../features/chat/messageSlice';
import { getSocket } from '../../services/socket';
import { formatDistanceToNow } from 'date-fns';
import UserAvatar from '../common/UserAvatar';
import { FiUsers } from 'react-icons/fi';

export default function ChatList({ searchQuery }) {
  const dispatch = useDispatch();
  const { chats, selectedChat, notification, loading } = useSelector((s) => s.chat);
  const { user } = useSelector((s) => s.auth);

  const filtered = chats.filter(chat => {
    const name = getChatName(chat, user);
    return name.toLowerCase().includes(searchQuery.toLowerCase());
  });

  const handleSelectChat = (chat) => {
    if (selectedChat?._id === chat._id) return;
    const socket = getSocket();
    if (selectedChat) socket?.emit('chat:leave', selectedChat._id);
    socket?.emit('chat:join', chat._id);
    dispatch(clearMessages());
    dispatch(setSelectedChat(chat));
    dispatch(clearNotifications(chat._id));
    dispatch(fetchMessages({ chatId: chat._id, page: 1 }));
  };

  if (loading) return (
    <div style={{ padding: '8px' }}>
      {[...Array(6)].map((_, i) => (
        <div key={i} style={{ display: 'flex', gap: 12, padding: '12px 8px', marginBottom: 4 }}>
          <div className="shimmer" style={{ width: 44, height: 44, borderRadius: '50%', flexShrink: 0 }} />
          <div style={{ flex: 1 }}>
            <div className="shimmer" style={{ height: 14, width: '60%', marginBottom: 8 }} />
            <div className="shimmer" style={{ height: 12, width: '80%' }} />
          </div>
        </div>
      ))}
    </div>
  );

  if (filtered.length === 0) return (
    <div style={{ padding: '32px 16px', textAlign: 'center', color: 'var(--text-muted)' }}>
      <p style={{ fontSize: '0.9375rem' }}>{searchQuery ? 'No chats found' : 'No conversations yet'}</p>
      <p style={{ fontSize: '0.8125rem', marginTop: 6 }}>Start a new chat to begin</p>
    </div>
  );

  return (
    <div>
      {filtered.map(chat => {
        const isSelected = selectedChat?._id === chat._id;
        const chatName = getChatName(chat, user);
        const other = getOtherUser(chat, user);
        const unread = notification.filter(n => {
          const nChatId = n.chat?._id || n.chat;
          return nChatId === chat._id;
        }).length;
        const latestMsg = chat.latestMessage;
        const preview = latestMsg
          ? latestMsg.isDeleted
            ? '🚫 Message deleted'
            : latestMsg.type !== 'text'
              ? `📎 ${latestMsg.type}`
              : latestMsg.content?.slice(0, 40) + (latestMsg.content?.length > 40 ? '...' : '')
          : 'Start the conversation';

        return (
          <button
            key={chat._id}
            style={{ ...styles.item, ...(isSelected ? styles.itemActive : {}) }}
            onClick={() => handleSelectChat(chat)}
          >
            <div style={{ position: 'relative', flexShrink: 0 }}>
              {chat.isGroupChat ? (
                <div style={styles.groupAvatar}>
                  <FiUsers size={20} color="white" />
                </div>
              ) : (
                <UserAvatar user={other} size={44} />
              )}
              {!chat.isGroupChat && other?.isOnline && (
                <span className="online-dot" style={{ position: 'absolute', bottom: 1, right: 1 }} />
              )}
            </div>
            <div style={styles.info}>
              <div style={styles.nameRow}>
                <span style={styles.name}>{chatName}</span>
                <span style={styles.time}>
                  {latestMsg ? formatDistanceToNow(new Date(latestMsg.createdAt), { addSuffix: false }) : ''}
                </span>
              </div>
              <div style={styles.previewRow}>
                <span style={{ ...styles.preview, color: unread > 0 ? 'var(--text-primary)' : 'var(--text-muted)' }}>{preview}</span>
                {unread > 0 && <span className="badge badge-primary">{unread}</span>}
              </div>
            </div>
          </button>
        );
      })}
    </div>
  );
}

function getChatName(chat, user) {
  if (chat.isGroupChat) return chat.chatName;
  const other = chat.users?.find(u => u._id !== user?._id);
  return other?.name || 'Unknown';
}

function getOtherUser(chat, user) {
  if (chat.isGroupChat) return null;
  return chat.users?.find(u => u._id !== user?._id);
}

const styles = {
  item: { display: 'flex', alignItems: 'center', gap: 12, padding: '10px 10px', width: '100%', borderRadius: 'var(--radius-md)', background: 'none', border: 'none', cursor: 'pointer', textAlign: 'left', transition: 'background 0.15s', marginBottom: 2 },
  itemActive: { background: 'rgba(124,110,247,0.15)', border: '1px solid rgba(124,110,247,0.2)' },
  groupAvatar: { width: 44, height: 44, borderRadius: '50%', background: 'var(--accent-gradient)', display: 'flex', alignItems: 'center', justifyContent: 'center' },
  info: { flex: 1, minWidth: 0 },
  nameRow: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 3 },
  name: { fontSize: '0.9375rem', fontWeight: 600, color: 'var(--text-primary)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', maxWidth: 160 },
  time: { fontSize: '0.6875rem', color: 'var(--text-muted)', flexShrink: 0, marginLeft: 6 },
  previewRow: { display: 'flex', justifyContent: 'space-between', alignItems: 'center' },
  preview: { fontSize: '0.8125rem', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', flex: 1, marginRight: 6 },
};
