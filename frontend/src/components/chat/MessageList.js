import React, { useEffect, useRef, useCallback } from 'react';
import { useSelector } from 'react-redux';
import MessageBubble from './MessageBubble';
import { format, isSameDay, isToday, isYesterday } from 'date-fns';

export default function MessageList({ messages, loading, hasMore, onLoadMore, messagesEndRef }) {
  const containerRef = useRef(null);
  const { user } = useSelector((s) => s.auth);

  const handleScroll = useCallback(() => {
    if (!containerRef.current) return;
    const { scrollTop } = containerRef.current;
    if (scrollTop < 60 && hasMore && !loading) {
      onLoadMore();
    }
  }, [hasMore, loading, onLoadMore]);

  useEffect(() => {
    const el = containerRef.current;
    if (el) el.addEventListener('scroll', handleScroll, { passive: true });
    return () => { if (el) el.removeEventListener('scroll', handleScroll); };
  }, [handleScroll]);

  // Group messages by date
  const grouped = [];
  let prevDate = null;
  messages.forEach((msg, idx) => {
    const msgDate = new Date(msg.createdAt);
    if (!prevDate || !isSameDay(prevDate, msgDate)) {
      grouped.push({ type: 'date', date: msgDate, key: `date-${idx}` });
      prevDate = msgDate;
    }
    grouped.push({ type: 'message', msg, key: msg._id });
  });

  return (
    <div ref={containerRef} style={styles.container}>
      {loading && messages.length === 0 && (
        <div style={styles.loadingWrap}>
          {[...Array(5)].map((_, i) => (
            <div key={i} style={{ display: 'flex', justifyContent: i % 2 === 0 ? 'flex-start' : 'flex-end', marginBottom: 12 }}>
              <div className="shimmer" style={{ width: `${180 + i * 30}px`, height: 40, borderRadius: 14 }} />
            </div>
          ))}
        </div>
      )}

      {hasMore && (
        <div style={styles.loadMore}>
          {loading ? (
            <span style={styles.loadMoreText}>Loading...</span>
          ) : (
            <button style={styles.loadMoreBtn} onClick={onLoadMore}>Load older messages</button>
          )}
        </div>
      )}

      {grouped.map((item) => {
        if (item.type === 'date') {
          return <DateSeparator key={item.key} date={item.date} />;
        }
        const isMine = item.msg.sender?._id === user?._id || item.msg.sender === user?._id;
        return (
          <MessageBubble key={item.key} message={item.msg} isMine={isMine} />
        );
      })}

      {messages.length === 0 && !loading && (
        <div style={styles.empty}>
          <div style={styles.emptyIcon}>💬</div>
          <p style={styles.emptyText}>No messages yet</p>
          <p style={styles.emptySubtext}>Send a message to start the conversation</p>
        </div>
      )}

      <div ref={messagesEndRef} />
    </div>
  );
}

function DateSeparator({ date }) {
  const label = isToday(date) ? 'Today' : isYesterday(date) ? 'Yesterday' : format(date, 'MMMM d, yyyy');
  return (
    <div style={styles.dateSep}>
      <div style={styles.dateLine} />
      <span style={styles.dateLabel}>{label}</span>
      <div style={styles.dateLine} />
    </div>
  );
}

const styles = {
  container: { flex: 1, overflowY: 'auto', padding: '12px 16px', display: 'flex', flexDirection: 'column', gap: 2 },
  loadingWrap: { padding: 20 },
  loadMore: { display: 'flex', justifyContent: 'center', padding: '8px 0 16px' },
  loadMoreText: { color: 'var(--text-muted)', fontSize: '0.8125rem' },
  loadMoreBtn: { background: 'var(--bg-elevated)', border: '1px solid var(--bg-hover)', color: 'var(--text-secondary)', padding: '6px 16px', borderRadius: 'var(--radius-full)', cursor: 'pointer', fontSize: '0.8125rem', transition: 'all 0.2s' },
  empty: { flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: 40 },
  emptyIcon: { fontSize: '3rem', marginBottom: 12 },
  emptyText: { color: 'var(--text-secondary)', fontSize: '1rem', fontWeight: 600, marginBottom: 4 },
  emptySubtext: { color: 'var(--text-muted)', fontSize: '0.875rem' },
  dateSep: { display: 'flex', alignItems: 'center', gap: 12, margin: '12px 0 8px' },
  dateLine: { flex: 1, height: 1, background: 'var(--bg-hover)' },
  dateLabel: { color: 'var(--text-muted)', fontSize: '0.75rem', fontWeight: 600, background: 'var(--bg-elevated)', padding: '2px 10px', borderRadius: 'var(--radius-full)', whiteSpace: 'nowrap' },
};
