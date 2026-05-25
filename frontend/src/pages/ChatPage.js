import React, { useEffect, useCallback } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { fetchChats, setSelectedChat, addNotification, setTyping, updateLatestMessage, updateUserOnlineStatus } from '../features/chat/chatSlice';
import { addMessage, updateMessage, removeMessage, markRead } from '../features/chat/messageSlice';
import { getSocket } from '../services/socket';
import Sidebar from '../components/layout/Sidebar';
import ChatWindow from '../components/chat/ChatWindow';
import NoChatSelected from '../components/chat/NoChatSelected';

export default function ChatPage() {
  const dispatch = useDispatch();
  const { selectedChat } = useSelector((s) => s.chat);
  const { user } = useSelector((s) => s.auth);

  useEffect(() => {
    dispatch(fetchChats());
  }, [dispatch]);

  useEffect(() => {
    const socket = getSocket();
    if (!socket) return;

    const onMessage = (msg) => {
      const chatId = msg.chat?._id || msg.chat;
      dispatch(updateLatestMessage(msg));
      if (selectedChat?._id === chatId) {
        dispatch(addMessage(msg));
      } else {
        dispatch(addNotification(msg));
      }
    };

    const onReaction = (data) => dispatch(updateMessage(data));
    const onDelete = (data) => dispatch(removeMessage(data.messageId));
    const onEdit = (data) => dispatch(updateMessage(data));
    const onRead = (data) => dispatch(markRead(data));
    const onTypingStart = (data) => dispatch(setTyping({ ...data, isTyping: true }));
    const onTypingStop = (data) => dispatch(setTyping({ ...data, isTyping: false }));
    const onUserOnline = (data) => dispatch(updateUserOnlineStatus({ userId: data.userId, isOnline: true }));
    const onUserOffline = (data) => dispatch(updateUserOnlineStatus({ userId: data.userId, isOnline: false, lastSeen: data.lastSeen }));

    socket.on('message:receive', onMessage);
    socket.on('message:reaction', onReaction);
    socket.on('message:delete', onDelete);
    socket.on('message:edit', onEdit);
    socket.on('message:read', onRead);
    socket.on('typing:start', onTypingStart);
    socket.on('typing:stop', onTypingStop);
    socket.on('user:online', onUserOnline);
    socket.on('user:offline', onUserOffline);

    return () => {
      socket.off('message:receive', onMessage);
      socket.off('message:reaction', onReaction);
      socket.off('message:delete', onDelete);
      socket.off('message:edit', onEdit);
      socket.off('message:read', onRead);
      socket.off('typing:start', onTypingStart);
      socket.off('typing:stop', onTypingStop);
      socket.off('user:online', onUserOnline);
      socket.off('user:offline', onUserOffline);
    };
  }, [dispatch, selectedChat]);

  return (
    <div style={styles.container}>
      <div style={styles.sidebar}>
        <Sidebar />
      </div>
      <div style={styles.main}>
        {selectedChat ? <ChatWindow /> : <NoChatSelected />}
      </div>
    </div>
  );
}

const styles = {
  container: {
    display: 'flex',
    height: '100vh',
    background: 'var(--bg-base)',
    overflow: 'hidden',
  },
  sidebar: {
    width: 'var(--sidebar-width)',
    flexShrink: 0,
    height: '100%',
    borderRight: '1px solid var(--bg-hover)',
    background: 'var(--bg-surface)',
    display: 'flex',
    flexDirection: 'column',
    '@media(max-width: 768px)': { display: 'none' },
  },
  main: {
    flex: 1,
    height: '100%',
    display: 'flex',
    flexDirection: 'column',
    overflow: 'hidden',
    background: `
      var(--bg-base)
      url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%237c6ef7' fill-opacity='0.03'%3E%3Cpath d='M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")
    `,
  },
};
