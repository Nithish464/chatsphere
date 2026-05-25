const router = require('express').Router();
const { searchUsers, getUserProfile, updateProfile, updatePassword } = require('../controllers/userController');
const { protect } = require('../middleware/auth');

router.get('/', protect, searchUsers);
router.get('/:id', protect, getUserProfile);
router.put('/profile', protect, updateProfile);
router.put('/password', protect, updatePassword);

module.exports = router;
