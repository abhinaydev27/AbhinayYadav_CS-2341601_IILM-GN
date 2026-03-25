const express = require('express');
const router = express.Router();
const { body } = require('express-validator');
const { register, login, googleAuth, logout, getMe, changePassword, refreshToken } = require('../controllers/authController');
const authenticate = require('../middleware/auth');
const validate = require('../middleware/validate');
const { authLimiter, apiLimiter } = require('../middleware/rateLimiter');

// public routes (rate-limited)
router.post(
  '/register',
  authLimiter,
  [
    body('username').trim().isLength({ min: 3, max: 30 }).withMessage('Username must be 3-30 characters'),
    body('email').isEmail().withMessage('Valid email required'),
    body('password').isLength({ min: 6 }).withMessage('Password must be at least 6 characters'),
  ],
  validate,
  register
);

router.post(
  '/login',
  authLimiter,
  [
    body('email').isEmail().withMessage('Valid email required'),
    body('password').notEmpty().withMessage('Password required'),
  ],
  validate,
  login
);

router.post('/google', authLimiter, googleAuth);

// protected auth routes (rate-limited — limiter first to protect auth db lookup)
router.post('/logout', apiLimiter, authenticate, logout);
router.get('/me', apiLimiter, authenticate, getMe);
router.put('/change-password', authLimiter, authenticate, changePassword);
router.post('/refresh', apiLimiter, authenticate, refreshToken);

module.exports = router;
