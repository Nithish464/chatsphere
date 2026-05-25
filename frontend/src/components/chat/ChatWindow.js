import React, { useEffect, useRef, useState, useCallback } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { fetchMessages } from '../../features/chat/messageSlice';
import { getSocket } from '../../services/socket';
import ChatHeader from './ChatHeader';
import MessageList from './MessageList';
import MessageInput from './MessageInput';
import api from '../../services/api';

export default function ChatWindow() {
  const dispatch = useDispatch();
  const { selectedChat } = useSelector((s) => s.chat);
  const { messages, loading, hasMore } = useSelector((s) => s.messages);
  const { user } = useSelector((s) => s.auth);
  const [page, setPage] = useState(1);
  const messagesEndRef = useRef(null);
  const containerRef = useRef(null);

  useEffect(() => {
    if (!selectedChat) return;
    setPage(1);
    dispatch(fetchMessages({ chatId: selectedChat._id, page: 1 }));
    // Mark as read
    api.put(`/messages/${selectedChat._id}/read`).catch(() => {});
    const socket = getSocket();
    socket?.emit('message:read', { chatId: selectedChat._id, userId: user._id });
  }, [selectedChat?._id, dispatch, user._id]);

  useEffect(() => {
    if (page === 1) {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages.length, page]);

  const loadMore = useCallback(() => {
    if (!hasMore || loading) return;
    const nextPage = page + 1;
    setPage(nextPage);
    dispatch(fetchMessages({ chatId: selectedChat._id, page: nextPage }));
  }, [hasMore, loading, page, selectedChat, dispatch]);

  return (
    <div style={styles.wrap}>
      <ChatHeader />
      <MessageList
        messages={messages}
        loading={loading}
        hasMore={hasMore}
        onLoadMore={loadMore}
        messagesEndRef={messagesEndRef}
        containerRef={containerRef}
      />
      <MessageInput />
    </div>
  );
}

const styles = {
  wrap: { display: 'flex', flexDirection: 'column', height: '100%', overflow: 'hidden' },
};
