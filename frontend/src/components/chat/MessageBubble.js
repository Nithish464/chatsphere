import React, { useState, useRef } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { format } from 'date-fns';
import { FiCheck, FiCheckCircle, FiCornerUpLeft, FiEdit2, FiTrash2, FiSmile, FiMoreHorizontal } from 'react-icons/fi';
import { addReaction, deleteMessage, editMessage } from '../../features/chat/messageSlice';
import { getSocket } from '../../services/socket';
import UserAvatar from '../common/UserAvatar';
import EmojiPickerPopup from '../common/EmojiPickerPopup';

const QUICK_EMOJIS = ['👍', '❤️', '😂', '😮', '😢', '🎉'];

export default function MessageBubble({ message, isMine }) {
  const dispatch = useDispatch();
  const { selectedChat } = useSelector((s) => s.chat);
  const { user } = useSelector((s) => s.auth);
  const [showActions, setShowActions] = useState(false);
  const [showEmoji, setShowEmoji] = useState(false);
  const [editing, setEditing] = useState(false);
  const [editText, setEditText] = useState(message.content);
  const [showQuickReact, setShowQuickReact] = useState(false);

  const handleReact = (emoji) => {
    dispatch(addReaction({ id: message._id, emoji }));
    const socket = getSocket();
    socket?.emit('message:reaction', { chatId: selectedChat._id, messageId: message._id, emoji, userId: user._id });
    setShowQuickReact(false);
    setShowEmoji(false);
  };

  const handleDelete = (deleteFor) => {
    dispatch(deleteMessage({ id: message._id, deleteFor }));
    const socket = getSocket();
    socket?.emit('message:delete', { chatId: selectedChat._id, messageId: message._id, deleteFor });
  };

  const handleEdit = () => {
    if (!editText.trim()) return;
    dispatch(editMessage({ id: message._id, content: editText }));
    const socket = getSocket();
    socket?.emit('message:edit', { chatId: selectedChat._id, _id: message._id, content: editText, isEdited: true });
    setEditing(false);
  };

  const readCount = message.readBy?.length || 0;
  const totalUsers = selectedChat?.users?.length || 2;
  const allRead = readCount >= totalUsers;

  if (message.type === 'system') {
    return (
      <div style={styles.system}>
        <span>{message.content}</span>
      </div>
    );
  }

  return (
    <div
      style={{ ...styles.row, justifyContent: isMine ? 'flex-end' : 'flex-start' }}
      onMouseEnter={() => setShowActions(true)}
      onMouseLeave={() => { setShowActions(false); setShowQuickReact(false); }}
    >
      {!isMine && (
        <div style={styles.avatarWrap}>
          <UserAvatar user={message.sender} size={30} />
        </div>
      )}

      <div style={{ maxWidth: '65%', position: 'relative' }}>
        {/* Reply context */}
        {message.replyTo && !message.replyTo.isDeleted && (
          <div style={{ ...styles.replyContext, alignSelf: isMine ? 'flex-end' : 'flex-start' }}>
            <span style={styles.replyName}>{message.replyTo.sender?.name}</span>
            <span style={styles.replyText}>{message.replyTo.content?.slice(0, 60)}...</span>
          </div>
        )}

        {/* Sender name for groups */}
        {!isMine && selectedChat?.isGroupChat && (
          <span style={styles.senderName}>{message.sender?.name}</span>
        )}

        {/* Action bar */}
        {showActions && !message.isDeleted && (
          <div style={{ ...styles.actions, [isMine ? 'right' : 'left']: '100%', marginLeft: isMine ? 0 : 4, marginRight: isMine ? 4 : 0 }}>
            <button className="btn-icon btn" style={styles.actionBtn} onClick={() => setShowQuickReact(!showQuickReact)} title="React">
              <FiSmile size={14} />
            </button>
            <button className="btn-icon btn" style={styles.actionBtn} title="Reply"><FiCornerUpLeft size={14} /></button>
            {isMine && message.type === 'text' && (
              <button className="btn-icon btn" style={styles.actionBtn} onClick={() => { setEditing(true); setEditText(message.content); }} title="Edit">
                <FiEdit2 size={14} />
              </button>
            )}
            {isMine && (
              <button className="btn-icon btn" style={{ ...styles.actionBtn, color: 'var(--danger)' }} onClick={() => handleDelete('everyone')} title="Delete">
                <FiTrash2 size={14} />
              </button>
            )}
          </div>
        )}

        {/* Quick emoji bar */}
        {showQuickReact && (
          <div style={{ ...styles.quickReact, [isMine ? 'right' : 'left']: 0 }}>
            {QUICK_EMOJIS.map(e => (
              <button key={e} style={styles.quickEmoji} onClick={() => handleReact(e)}>{e}</button>
            ))}
          </div>
        )}

        {/* Bubble */}
        {editing ? (
          <div style={styles.editWrap}>
            <input
              value={editText}
              onChange={e => setEditText(e.target.value)}
              className="input-base"
              style={{ fontSize: '0.9375rem', padding: '8px 12px' }}
              onKeyDown={e => { if (e.key === 'Enter') handleEdit(); if (e.key === 'Escape') setEditing(false); }}
              autoFocus
            />
            <div style={{ display: 'flex', gap: 6, marginTop: 6, justifyContent: 'flex-end' }}>
              <button className="btn btn-ghost" style={{ fontSize: '0.75rem', padding: '4px 10px' }} onClick={() => setEditing(false)}>Cancel</button>
              <button className="btn btn-primary" style={{ fontSize: '0.75rem', padding: '4px 10px' }} onClick={handleEdit}>Save</button>
            </div>
          </div>
        ) : (
          <div style={{ ...styles.bubble, ...(isMine ? styles.sent : styles.received) }}
            className={isMine ? 'message-sent' : 'message-received'}>
            {message.isDeleted ? (
              <span style={styles.deleted}>🚫 This message was deleted</span>
            ) : message.type === 'image' ? (
              <div>
                <img src={message.file?.url} alt="img" style={styles.msgImage} />
                {message.content && <p style={{ marginTop: 6, fontSize: '0.875rem' }}>{message.content}</p>}
              </div>
            ) : message.type === 'file' ? (
              <a href={message.file?.url} target="_blank" rel="noopener noreferrer" style={styles.fileLink}>
                📎 {message.file?.name || 'File'}
                <span style={styles.fileSize}>{formatFileSize(message.file?.size)}</span>
              </a>
            ) : (
              <p style={styles.text}>{message.content}</p>
            )}

            <div style={styles.meta}>
              <span style={styles.time}>{format(new Date(message.createdAt), 'HH:mm')}</span>
              {message.isEdited && <span style={styles.edited}>edited</span>}
              {isMine && (
                <span style={{ color: allRead ? '#60a5fa' : 'rgba(255,255,255,0.5)', display: 'flex', alignItems: 'center' }}>
                  {allRead ? <FiCheckCircle size={12} /> : <FiCheck size={12} />}
                </span>
              )}
            </div>
          </div>
        )}

        {/* Reactions */}
        {message.reactions?.length > 0 && (
          <div style={{ ...styles.reactionsRow, justifyContent: isMine ? 'flex-end' : 'flex-start' }}>
            {message.reactions.map((r) => (
              <button key={r.emoji} style={styles.reaction} onClick={() => handleReact(r.emoji)}>
                {r.emoji} <span style={styles.reactCount}>{r.users.length}</span>
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function formatFileSize(bytes) {
  if (!bytes) return '';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / 1024 / 1024).toFixed(1)} MB`;
}

const styles = {
  row: { display: 'flex', alignItems: 'flex-end', gap: 8, marginBottom: 4, animation: 'fadeIn 0.2s ease' },
  avatarWrap: { flexShrink: 0, alignSelf: 'flex-end', marginBottom: 4 },
  senderName: { display: 'block', fontSize: '0.75rem', fontWeight: 600, color: 'var(--accent-secondary)', marginBottom: 4, marginLeft: 4 },
  bubble: { padding: '10px 14px', borderRadius: 18, maxWidth: '100%', position: 'relative', wordBreak: 'break-word' },
  sent: {},
  received: {},
  text: { fontSize: '0.9375rem', lineHeight: 1.5, margin: 0 },
  deleted: { fontSize: '0.875rem', opacity: 0.6, fontStyle: 'italic' },
  meta: { display: 'flex', alignItems: 'center', gap: 4, marginTop: 4, justifyContent: 'flex-end' },
  time: { fontSize: '0.6875rem', opacity: 0.65 },
  edited: { fontSize: '0.625rem', opacity: 0.5, fontStyle: 'italic' },
  reactionsRow: { display: 'flex', flexWrap: 'wrap', gap: 4, marginTop: 4 },
  reaction: { display: 'inline-flex', alignItems: 'center', gap: 3, background: 'var(--bg-elevated)', border: '1px solid var(--bg-hover)', borderRadius: 'var(--radius-full)', padding: '2px 8px', cursor: 'pointer', fontSize: '0.875rem', transition: 'all 0.15s' },
  reactCount: { fontSize: '0.75rem', color: 'var(--text-secondary)' },
  actions: { position: 'absolute', top: '50%', transform: 'translateY(-50%)', display: 'flex', gap: 2, background: 'var(--bg-overlay)', borderRadius: 'var(--radius-md)', padding: '4px', border: '1px solid var(--bg-hover)', zIndex: 10, boxShadow: 'var(--shadow-md)' },
  actionBtn: { width: 28, height: 28, fontSize: 14 },
  quickReact: { position: 'absolute', bottom: '100%', marginBottom: 4, display: 'flex', gap: 4, background: 'var(--bg-overlay)', border: '1px solid var(--bg-hover)', borderRadius: 'var(--radius-full)', padding: '6px 10px', zIndex: 20, boxShadow: 'var(--shadow-lg)' },
  quickEmoji: { background: 'none', border: 'none', cursor: 'pointer', fontSize: '1.125rem', borderRadius: 6, padding: '2px 4px', transition: 'transform 0.15s' },
  replyContext: { background: 'rgba(124,110,247,0.1)', borderLeft: '3px solid var(--accent-primary)', borderRadius: '0 var(--radius-sm) var(--radius-sm) 0', padding: '6px 10px', marginBottom: 4, maxWidth: '100%' },
  replyName: { display: 'block', fontSize: '0.75rem', fontWeight: 700, color: 'var(--accent-secondary)', marginBottom: 2 },
  replyText: { fontSize: '0.8125rem', color: 'var(--text-secondary)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', display: 'block' },
  msgImage: { maxWidth: 280, maxHeight: 280, borderRadius: 'var(--radius-md)', display: 'block', cursor: 'pointer' },
  fileLink: { display: 'flex', alignItems: 'center', gap: 8, color: 'inherit', textDecoration: 'none', fontSize: '0.875rem' },
  fileSize: { fontSize: '0.75rem', opacity: 0.6, marginLeft: 'auto' },
  editWrap: { minWidth: 240 },
  system: { textAlign: 'center', color: 'var(--text-muted)', fontSize: '0.8125rem', margin: '8px 0', padding: '4px 12px', background: 'var(--bg-elevated)', borderRadius: 'var(--radius-full)', display: 'inline-block', alignSelf: 'center' },
};
