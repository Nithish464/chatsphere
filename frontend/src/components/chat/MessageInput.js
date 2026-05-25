import React, { useState, useRef, useCallback, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { FiSend, FiPaperclip, FiSmile, FiMic, FiImage, FiX } from 'react-icons/fi';
import { sendMessage } from '../../features/chat/messageSlice';
import { updateLatestMessage } from '../../features/chat/chatSlice';
import { getSocket } from '../../services/socket';
import api from '../../services/api';
import toast from 'react-hot-toast';
import data from '@emoji-mart/data';
import Picker from '@emoji-mart/react';

export default function MessageInput() {
  const dispatch = useDispatch();
  const { selectedChat } = useSelector((s) => s.chat);
  const { user } = useSelector((s) => s.auth);
  const [text, setText] = useState('');
  const [showEmoji, setShowEmoji] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [preview, setPreview] = useState(null);
  const inputRef = useRef(null);
  const typingTimerRef = useRef(null);
  const isTypingRef = useRef(false);
  const fileRef = useRef(null);

  const emitTyping = useCallback(() => {
    const socket = getSocket();
    if (!socket || !selectedChat) return;
    if (!isTypingRef.current) {
      isTypingRef.current = true;
      socket.emit('typing:start', { chatId: selectedChat._id, userId: user._id, userName: user.name });
    }
    clearTimeout(typingTimerRef.current);
    typingTimerRef.current = setTimeout(() => {
      isTypingRef.current = false;
      socket.emit('typing:stop', { chatId: selectedChat._id, userId: user._id });
    }, 1500);
  }, [selectedChat, user]);

  const handleSend = async () => {
    if (!text.trim() && !preview) return;
    const socket = getSocket();
    clearTimeout(typingTimerRef.current);
    isTypingRef.current = false;
    socket?.emit('typing:stop', { chatId: selectedChat._id, userId: user._id });

    let messageData = { chatId: selectedChat._id, content: text.trim(), type: 'text' };

    if (preview) {
      try {
        setUploading(true);
        const res = await api.post('/uploads', preview.formData, {
          headers: { 'Content-Type': 'multipart/form-data' },
        });
        messageData = {
          chatId: selectedChat._id,
          content: text.trim(),
          type: preview.isImage ? 'image' : 'file',
          file: res.data,
        };
        setPreview(null);
      } catch (err) {
        toast.error('Upload failed');
        setUploading(false);
        return;
      } finally {
        setUploading(false);
      }
    }

    const result = await dispatch(sendMessage(messageData));
    if (result.payload) {
      dispatch(updateLatestMessage(result.payload));
      socket?.emit('message:send', result.payload);
    }
    setText('');
    inputRef.current?.focus();
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    if (file.size > 50 * 1024 * 1024) { toast.error('File too large (max 50MB)'); return; }
    const fd = new FormData();
    fd.append('file', file);
    const isImage = file.type.startsWith('image/');
    setPreview({ name: file.name, size: file.size, isImage, url: isImage ? URL.createObjectURL(file) : null, formData: fd });
    e.target.value = '';
  };

  const handleEmojiSelect = (emoji) => {
    setText(prev => prev + emoji.native);
    inputRef.current?.focus();
  };

  return (
    <div style={styles.container}>
      {/* File preview */}
      {preview && (
        <div style={styles.previewBar}>
          <div style={styles.previewContent}>
            {preview.isImage
              ? <img src={preview.url} alt="" style={styles.previewImg} />
              : <span style={styles.previewFile}>📎 {preview.name}</span>
            }
            <span style={styles.previewSize}>{formatSize(preview.size)}</span>
          </div>
          <button className="btn-icon btn" onClick={() => { setPreview(null); URL.revokeObjectURL(preview.url); }}>
            <FiX size={16} />
          </button>
        </div>
      )}

      {/* Emoji picker */}
      {showEmoji && (
        <div style={styles.emojiWrap}>
          <Picker
            data={data}
            onEmojiSelect={handleEmojiSelect}
            theme="dark"
            previewPosition="none"
            skinTonePosition="none"
          />
        </div>
      )}

      <div style={styles.row}>
        <button className="btn-icon btn" style={styles.actionBtn} onClick={() => setShowEmoji(!showEmoji)} title="Emoji">
          <FiSmile size={20} />
        </button>

        <button className="btn-icon btn" style={styles.actionBtn} onClick={() => fileRef.current?.click()} title="Attach file">
          <FiPaperclip size={19} />
        </button>
        <input ref={fileRef} type="file" style={{ display: 'none' }} onChange={handleFileChange} accept="*/*" />

        <div style={styles.inputWrap}>
          <textarea
            ref={inputRef}
            style={styles.input}
            placeholder="Type a message..."
            value={text}
            onChange={e => { setText(e.target.value); emitTyping(); }}
            onKeyDown={handleKeyDown}
            rows={1}
          />
        </div>

        <button
          className="btn"
          style={{ ...styles.sendBtn, opacity: (!text.trim() && !preview) ? 0.5 : 1 }}
          onClick={handleSend}
          disabled={uploading || (!text.trim() && !preview)}
          title="Send"
        >
          {uploading ? <span style={styles.spinner} /> : <FiSend size={18} />}
        </button>
      </div>
    </div>
  );
}

function formatSize(b) {
  if (!b) return '';
  if (b < 1024) return `${b}B`;
  if (b < 1024 * 1024) return `${(b / 1024).toFixed(1)}KB`;
  return `${(b / 1024 / 1024).toFixed(1)}MB`;
}

const styles = {
  container: { flexShrink: 0, background: 'var(--bg-surface)', borderTop: '1px solid var(--bg-hover)', position: 'relative' },
  previewBar: { display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '8px 16px', background: 'var(--bg-elevated)', borderBottom: '1px solid var(--bg-hover)' },
  previewContent: { display: 'flex', alignItems: 'center', gap: 10 },
  previewImg: { width: 48, height: 48, objectFit: 'cover', borderRadius: 8 },
  previewFile: { fontSize: '0.875rem', color: 'var(--text-primary)' },
  previewSize: { fontSize: '0.75rem', color: 'var(--text-muted)' },
  emojiWrap: { position: 'absolute', bottom: '100%', left: 12, zIndex: 100, marginBottom: 4 },
  row: { display: 'flex', alignItems: 'center', gap: 8, padding: '10px 12px' },
  actionBtn: { flexShrink: 0, color: 'var(--text-secondary)' },
  inputWrap: { flex: 1 },
  input: { width: '100%', background: 'var(--bg-elevated)', border: '1px solid var(--bg-hover)', color: 'var(--text-primary)', borderRadius: 'var(--radius-xl)', padding: '10px 16px', fontFamily: 'inherit', fontSize: '0.9375rem', resize: 'none', outline: 'none', lineHeight: 1.5, maxHeight: 120, overflow: 'auto', transition: 'border-color 0.2s' },
  sendBtn: { width: 42, height: 42, borderRadius: '50%', background: 'var(--accent-gradient)', color: 'white', border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, transition: 'all 0.2s', boxShadow: '0 2px 12px var(--accent-glow)' },
  spinner: { width: 16, height: 16, borderRadius: '50%', border: '2px solid rgba(255,255,255,0.3)', borderTopColor: 'white', animation: 'spin 0.6s linear infinite', display: 'inline-block' },
};
