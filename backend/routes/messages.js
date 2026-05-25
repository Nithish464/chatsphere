const router = require('express').Router();
const {
  sendMessage,
  getMessages,
  markAsRead,
  addReaction,
  deleteMessage,
  editMessage,
  searchMessages,
} = require('../controllers/messageController');
const { protect } = require('../middleware/auth');

router.post('/', protect, sendMessage);
router.get('/search', protect, searchMessages);
router.get('/:chatId', protect, getMessages);
router.put('/:chatId/read', protect, markAsRead);
router.put('/:id/react', protect, addReaction);
router.put('/:id', protect, editMessage);
router.delete('/:id', protect, deleteMessage);

module.exports = router;
