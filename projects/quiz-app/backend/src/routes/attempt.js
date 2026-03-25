const express = require('express');
const router = express.Router();
const { startAttempt, submitAttempt, getAttemptById, getUserAttempts, reportTabSwitch } = require('../controllers/attemptController');
const authenticate = require('../middleware/auth');
const { apiLimiter } = require('../middleware/rateLimiter');

router.post('/quiz/:quizId/start', apiLimiter, authenticate, startAttempt);
router.put('/:id/submit', apiLimiter, authenticate, submitAttempt);
router.get('/me', apiLimiter, authenticate, getUserAttempts);
router.get('/:id', apiLimiter, authenticate, getAttemptById);
router.patch('/:id/tab-switch', apiLimiter, authenticate, reportTabSwitch);

module.exports = router;
