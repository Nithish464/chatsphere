const asyncHandler = require('express-async-handler');
const Message = require('../models/Message');
const Chat = require('../models/Chat');
const User = require('../models/User');

const populateMessage = (query) =>
  query
    .populate('sender', 'name avatar email')
    .populate('chat')
    .populate('replyTo')
    .populate({ path: 'replyTo', populate: { path: 'sender', select: 'name' } });

// @desc Send message
// @route POST /api/messages
exports.sendMessage = asyncHandler(async (req, res) => {
  const { chatId, content, type = 'text', file, replyTo } = req.body;
  if (!chatId) {
    res.status(400);
    throw new Error('chatId is required');
  }
  const message = await Message.create({
    sender: req.user._id,
    content,
    chat: chatId,
    type,
    file,
    replyTo,
    readBy: [req.user._id],
  });
  await Chat.findByIdAndUpdate(chatId, { latestMessage: message._id });
  const fullMsg = await populateMessage(Message.findById(message._id));
  res.status(201).json(fullMsg);
});

// @desc Get messages
// @route GET /api/messages/:chatId
exports.getMessages = asyncHandler(async (req, res) => {
  const { page = 1, limit = 40 } = req.query;
  const skip = (page - 1) * limit;
  const messages = await populateMessage(
    Message.find({
      chat: req.params.chatId,
      deletedFor: { $nin: [req.user._id] },
    })
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit))
  );
  const total = await Message.countDocuments({ chat: req.params.chatId });
  res.json({
    messages: messages.reverse(),
    hasMore: skip + messages.length < total,
    total,
  });
});

// @desc Mark messages as read
// @route PUT /api/messages/:chatId/read
exports.markAsRead = asyncHandler(async (req, res) => {
  await Message.updateMany(
    { chat: req.params.chatId, readBy: { $nin: [req.user._id] } },
    { $addToSet: { readBy: req.user._id } }
  );
  res.json({ message: 'Messages marked as read' });
});

// @desc Add reaction
// @route PUT /api/messages/:id/react
exports.addReaction = asyncHandler(async (req, res) => {
  const { emoji } = req.body;
  const message = await Message.findById(req.params.id);
  if (!message) {
    res.status(404);
    throw new Error('Message not found');
  }
  const reactionIndex = message.reactions.findIndex((r) => r.emoji === emoji);
  if (reactionIndex > -1) {
    const userIndex = message.reactions[reactionIndex].users.indexOf(req.user._id);
    if (userIndex > -1) {
      message.reactions[reactionIndex].users.splice(userIndex, 1);
      if (message.reactions[reactionIndex].users.length === 0) {
        message.reactions.splice(reactionIndex, 1);
      }
    } else {
      message.reactions[reactionIndex].users.push(req.user._id);
    }
  } else {
    message.reactions.push({ emoji, users: [req.user._id] });
  }
  await message.save();
  const updated = await populateMessage(Message.findById(message._id));
  res.json(updated);
});

// @desc Delete message
// @route DELETE /api/messages/:id
exports.deleteMessage = asyncHandler(async (req, res) => {
  const { deleteFor } = req.query; // 'me' or 'everyone'
  const message = await Message.findById(req.params.id);
  if (!message) {
    res.status(404);
    throw new Error('Message not found');
  }
  if (deleteFor === 'everyone' && message.sender.toString() === req.user._id.toString()) {
    message.isDeleted = true;
    message.content = 'This message was deleted';
    await message.save();
  } else {
    message.deletedFor.push(req.user._id);
    await message.save();
  }
  res.json({ message: 'Message deleted', _id: message._id });
});

// @desc Edit message
// @route PUT /api/messages/:id
exports.editMessage = asyncHandler(async (req, res) => {
  const { content } = req.body;
  const message = await Message.findById(req.params.id);
  if (!message) {
    res.status(404);
    throw new Error('Message not found');
  }
  if (message.sender.toString() !== req.user._id.toString()) {
    res.status(403);
    throw new Error('Not authorized');
  }
  message.content = content;
  message.isEdited = true;
  message.editedAt = new Date();
  await message.save();
  const updated = await populateMessage(Message.findById(message._id));
  res.json(updated);
});

// @desc Search messages
// @route GET /api/messages/search
exports.searchMessages = asyncHandler(async (req, res) => {
  const { q, chatId } = req.query;
  if (!q) return res.json([]);
  const query = { $text: { $search: q }, isDeleted: false };
  if (chatId) query.chat = chatId;
  const messages = await populateMessage(Message.find(query).limit(20));
  res.json(messages);
});
