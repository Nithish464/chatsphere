const asyncHandler = require('express-async-handler');
const User = require('../models/User');

// @desc Search users
exports.searchUsers = asyncHandler(async (req, res) => {
  const keyword = req.query.search
    ? {
        $or: [
          { name: { $regex: req.query.search, $options: 'i' } },
          { email: { $regex: req.query.search, $options: 'i' } },
        ],
      }
    : {};
  const users = await User.find({ ...keyword, _id: { $ne: req.user._id } })
    .select('-password')
    .limit(20);
  res.json(users);
});

// @desc Get user profile
exports.getUserProfile = asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id).select('-password');
  if (!user) { res.status(404); throw new Error('User not found'); }
  res.json(user);
});

// @desc Update profile
exports.updateProfile = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id);
  if (!user) { res.status(404); throw new Error('User not found'); }
  const { name, bio } = req.body;
  if (name) user.name = name;
  if (bio !== undefined) user.bio = bio;

  // Handle avatar upload
  if (req.body.avatar && req.body.avatar.startsWith('data:image')) {
    if (process.env.CLOUDINARY_CLOUD_NAME) {
      const cloudinary = require('../config/cloudinary');
      if (user.avatar.public_id) {
        await cloudinary.uploader.destroy(user.avatar.public_id).catch(() => {});
      }
      const result = await cloudinary.uploader.upload(req.body.avatar, {
        folder: 'chatsphere/avatars',
        width: 300,
        crop: 'scale',
      });
      user.avatar = { public_id: result.public_id, url: result.secure_url };
    } else {
      // Store base64 directly (no Cloudinary)
      user.avatar = { public_id: `local_${Date.now()}`, url: req.body.avatar };
    }
  }

  await user.save();
  res.json(user);
});

// @desc Update password
exports.updatePassword = asyncHandler(async (req, res) => {
  const { currentPassword, newPassword } = req.body;
  const user = await User.findById(req.user._id);
  if (!(await user.matchPassword(currentPassword))) {
    res.status(401); throw new Error('Current password is incorrect');
  }
  user.password = newPassword;
  await user.save();
  res.json({ message: 'Password updated successfully' });
});
