const express = require('express');
const router = express.Router();
const { getUserNotifications, markAsRead } = require('../controllers/notificationController');

// ✅ Sahi import: Aapki file se 'protect' function nikal liya
const { protect } = require('../middleware/authMiddleware'); 

// ✅ Dono routes mein 'protect' laga diya
router.get('/', protect, getUserNotifications);
router.put('/mark-read', protect, markAsRead);

module.exports = router;