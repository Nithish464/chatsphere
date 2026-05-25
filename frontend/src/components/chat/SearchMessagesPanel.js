import React, { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { FiSearch, FiX } from 'react-icons/fi';
import { searchMessages, clearSearch } from '../../features/chat/messageSlice';
import { format } from 'date-fns';

export default function SearchMessagesPanel({ onClose }) {
  const dispatch = useDispatch();
  const { searchResults, searching } = useSelector((s) => s.messages);
  const { selectedChat } = useSelector((s) => s.chat);
  const [query, setQuery] = useState('');

  const handleSearch = (e) => {
    const val = e.target.value;
    setQuery(val);
    if (val.trim().length > 1) {
      dispatch(searchMessages({ q: val, chatId: selectedChat?._id }));
    } else {
      dispatch(clearSearch());
    }
  };

  const handleClose = () => { dispatch(clearSearch()); onClose(); };

  return (
    <div style={styles.panel}>
      <div style={styles.header}>
        <FiSearch size={16} style={{ color: 'var(--text-muted)', flexShrink: 0 }} />
        <input
          className="input-base"
          style={{ border: 'none', background: 'transparent', padding: '0 8px', fontSize: '0.9375rem', flex: 1 }}
          placeholder="Search messages..."
          value={query}
          onChange={handleSearch}
          autoFocus
        />
        <button className="btn-icon btn" onClick={handleClose}><FiX size={16} /></button>
      </div>
      {searching && <p style={styles.hint}>Searching...</p>}
      {!searching && query.length > 1 && searchResults.length === 0 && <p style={styles.hint}>No messages found</p>}
      <div style={styles.results}>
        {searchResults.map(msg => (
          <div key={msg._id} style={styles.result}>
            <span style={styles.resultSender}>{msg.sender?.name}</span>
            <p style={styles.resultText}>{msg.content}</p>
            <span style={styles.resultTime}>{format(new Date(msg.createdAt), 'MMM d, HH:mm')}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

const styles = {
  panel: { borderBottom: '1px solid var(--bg-hover)', background: 'var(--bg-surface)' },
  header: { display: 'flex', alignItems: 'center', padding: '8px 12px', gap: 4 },
  hint: { textAlign: 'center', color: 'var(--text-muted)', padding: '10px 0', fontSize: '0.875rem' },
  results: { maxHeight: 240, overflowY: 'auto', padding: '4px 12px 8px' },
  result: { padding: '8px 10px', borderRadius: 'var(--radius-md)', marginBottom: 4, background: 'var(--bg-elevated)', cursor: 'pointer' },
  resultSender: { fontSize: '0.75rem', fontWeight: 700, color: 'var(--accent-secondary)', display: 'block', marginBottom: 2 },
  resultText: { fontSize: '0.875rem', color: 'var(--text-primary)', margin: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' },
  resultTime: { fontSize: '0.6875rem', color: 'var(--text-muted)' },
};
