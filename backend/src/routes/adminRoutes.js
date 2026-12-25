const express = require('express');
const router = express.Router();
const { getDashboardStats, getAllUsers, getPendingNgos, verifyNgo, rejectNgo } = require('../controllers/adminController');
const { protect, authorize } = require('../middleware/authMiddleware');

router.use(protect, authorize('admin')); 

router.get('/stats', getDashboardStats);
router.get('/users', getAllUsers);
router.get('/pending-ngos', getPendingNgos); // 👈 Naya
router.put('/verify-ngo/:id', verifyNgo);
router.delete('/reject-ngo/:id', rejectNgo); // 👈 Naya

module.exports = router;