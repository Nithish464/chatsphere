const User = require('../models/User');
const Message = require('../models/Message');

const onlineUsers = new Map();

const initSocket = (io) => {
  io.on('connection', (socket) => {
    console.log(`🔌 Socket connected: ${socket.id}`);

    // Setup user
    socket.on('setup', async (userId) => {
      if (!userId) return;
      socket.userId = userId;
      socket.join(userId);
      onlineUsers.set(userId, socket.id);
      await User.findByIdAndUpdate(userId, { isOnline: true, socketId: socket.id });
      io.emit('user:online', { userId, isOnline: true });
      console.log(`👤 User ${userId} is online`);
    });

    // Join chat room
    socket.on('chat:join', (chatId) => {
      socket.join(chatId);
    });

    // Leave chat room
    socket.on('chat:leave', (chatId) => {
      socket.leave(chatId);
    });

    // New message
    socket.on('message:send', (message) => {
      const chat = message.chat;
      if (!chat) return;
      const roomId = chat._id || chat;
      socket.to(roomId).emit('message:receive', message);
      // Notify users not in chat
      if (chat.users) {
        chat.users.forEach((user) => {
          const uid = user._id || user;
          if (uid.toString() !== message.sender._id?.toString()) {
            io.to(uid.toString()).emit('notification:new', message);
          }
        });
      }
    });

    // Typing indicators
    socket.on('typing:start', ({ chatId, userId, userName }) => {
      socket.to(chatId).emit('typing:start', { chatId, userId, userName });
    });

    socket.on('typing:stop', ({ chatId, userId }) => {
      socket.to(chatId).emit('typing:stop', { chatId, userId });
    });

    // Message read
    socket.on('message:read', ({ chatId, userId }) => {
      socket.to(chatId).emit('message:read', { chatId, userId });
    });

    // Reaction
    socket.on('message:reaction', (data) => {
      socket.to(data.chatId).emit('message:reaction', data);
    });

    // Message deleted
    socket.on('message:delete', (data) => {
      socket.to(data.chatId).emit('message:delete', data);
    });

    // Message edited
    socket.on('message:edit', (data) => {
      socket.to(data.chatId).emit('message:edit', data);
    });

    // Group events
    socket.on('group:updated', (data) => {
      data.users?.forEach((uid) => {
        io.to(uid.toString()).emit('group:updated', data);
      });
    });

    // Disconnect
    socket.on('disconnect', async () => {
      if (socket.userId) {
        onlineUsers.delete(socket.userId);
        await User.findByIdAndUpdate(socket.userId, {
          isOnline: false,
          lastSeen: new Date(),
          socketId: null,
        });
        io.emit('user:offline', { userId: socket.userId, lastSeen: new Date() });
        console.log(`👤 User ${socket.userId} is offline`);
      }
      console.log(`🔌 Socket disconnected: ${socket.id}`);
    });
  });
};

module.exports = { initSocket, onlineUsers };
