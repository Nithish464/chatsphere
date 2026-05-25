const asyncHandler = require('express-async-handler');
const Chat = require('../models/Chat');
const User = require('../models/User');
const Message = require('../models/Message');

const populateChat = (query) =>
  query
    .populate('users', '-password')
    .populate('groupAdmin', '-password')
    .populate({
      path: 'latestMessage',
      populate: { path: 'sender', select: 'name avatar email' },
    });

// @desc Access or create private chat
// @route POST /api/chats
exports.accessChat = asyncHandler(async (req, res) => {
  const { userId } = req.body;
  if (!userId) {
    res.status(400);
    throw new Error('UserId not provided');
  }
  let chat = await populateChat(
    Chat.findOne({
      isGroupChat: false,
      $and: [
        { users: { $elemMatch: { $eq: req.user._id } } },
        { users: { $elemMatch: { $eq: userId } } },
      ],
    })
  );
  if (chat) return res.json(chat);
  chat = await Chat.create({
    chatName: 'private',
    isGroupChat: false,
    users: [req.user._id, userId],
  });
  const fullChat = await populateChat(Chat.findById(chat._id));
  res.status(201).json(fullChat);
});

// @desc Get all user chats
// @route GET /api/chats
exports.fetchChats = asyncHandler(async (req, res) => {
  const chats = await populateChat(
    Chat.find({ users: { $elemMatch: { $eq: req.user._id } } }).sort({ updatedAt: -1 })
  );
  res.json(chats);
});

// @desc Create group chat
// @route POST /api/chats/group
exports.createGroupChat = asyncHandler(async (req, res) => {
  const { users, chatName, description } = req.body;
  if (!users || !chatName) {
    res.status(400);
    throw new Error('Please provide users and group name');
  }
  const parsedUsers = JSON.parse(users);
  if (parsedUsers.length < 2) {
    res.status(400);
    throw new Error('Group chat requires at least 2 members');
  }
  parsedUsers.push(req.user._id);
  const chat = await Chat.create({
    chatName,
    isGroupChat: true,
    users: parsedUsers,
    groupAdmin: req.user._id,
    description: description || '',
  });
  const fullChat = await populateChat(Chat.findById(chat._id));
  res.status(201).json(fullChat);
});

// @desc Rename group
// @route PUT /api/chats/group/:id
exports.renameGroup = asyncHandler(async (req, res) => {
  const { chatName, description } = req.body;
  const chat = await populateChat(
    Chat.findByIdAndUpdate(req.params.id, { chatName, description }, { new: true })
  );
  if (!chat) {
    res.status(404);
    throw new Error('Chat not found');
  }
  res.json(chat);
});

// @desc Add member to group
// @route PUT /api/chats/group/:id/add
exports.addToGroup = asyncHandler(async (req, res) => {
  const { userId } = req.body;
  const chat = await populateChat(
    Chat.findByIdAndUpdate(
      req.params.id,
      { $addToSet: { users: userId } },
      { new: true }
    )
  );
  if (!chat) {
    res.status(404);
    throw new Error('Chat not found');
  }
  res.json(chat);
});

// @desc Remove member from group
// @route PUT /api/chats/group/:id/remove
exports.removeFromGroup = asyncHandler(async (req, res) => {
  const { userId } = req.body;
  const chat = await populateChat(
    Chat.findByIdAndUpdate(
      req.params.id,
      { $pull: { users: userId } },
      { new: true }
    )
  );
  if (!chat) {
    res.status(404);
    throw new Error('Chat not found');
  }
  res.json(chat);
});

// @desc Delete/Leave chat
// @route DELETE /api/chats/:id
exports.deleteChat = asyncHandler(async (req, res) => {
  const chat = await Chat.findById(req.params.id);
  if (!chat) {
    res.status(404);
    throw new Error('Chat not found');
  }
  if (chat.isGroupChat && chat.groupAdmin.toString() !== req.user._id.toString()) {
    res.status(403);
    throw new Error('Only admin can delete group');
  }
  await Message.deleteMany({ chat: req.params.id });
  await Chat.findByIdAndDelete(req.params.id);
  res.json({ message: 'Chat deleted' });
});
