const express = require('express');
const router = express.Router();
const { getUserAnalytics, getAdminAnalytics, getQuizAnalytics } = require('../controllers/analyticsController');
const authenticate = require('../middleware/auth');
const requireRole = require('../middleware/roleCheck');
const { apiLimiter } = require('../middleware/rateLimiter');

router.use(apiLimiter);

router.get('/me', authenticate, getUserAnalytics);
router.get('/admin', authenticate, requireRole('admin'), getAdminAnalytics);
router.get('/quiz/:quizId', authenticate, requireRole('creator', 'admin'), getQuizAnalytics);

module.exports = router;
