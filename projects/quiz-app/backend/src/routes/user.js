const express = require('express');
const router = express.Router();
const multer = require('multer');
const { getProfile, updateProfile, getUserBadges, getStreak } = require('../controllers/userController');
const authenticate = require('../middleware/auth');
const { apiLimiter } = require('../middleware/rateLimiter');

const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 5 * 1024 * 1024 } });

router.use(apiLimiter);

// public profile by username
router.get('/profile/:username', getProfile);

// authenticated user routes
router.put('/me', authenticate, upload.single('avatar'), updateProfile);
router.get('/me/badges', authenticate, getUserBadges);
router.get('/me/streak', authenticate, getStreak);

module.exports = router;
