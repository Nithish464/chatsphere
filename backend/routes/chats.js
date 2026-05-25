const router = require('express').Router();
const {
  accessChat,
  fetchChats,
  createGroupChat,
  renameGroup,
  addToGroup,
  removeFromGroup,
  deleteChat,
} = require('../controllers/chatController');
const { protect } = require('../middleware/auth');

router.post('/', protect, accessChat);
router.get('/', protect, fetchChats);
router.post('/group', protect, createGroupChat);
router.put('/group/:id', protect, renameGroup);
router.put('/group/:id/add', protect, addToGroup);
router.put('/group/:id/remove', protect, removeFromGroup);
router.delete('/:id', protect, deleteChat);

module.exports = router;
