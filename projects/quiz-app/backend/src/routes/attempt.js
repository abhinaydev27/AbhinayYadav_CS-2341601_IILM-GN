const express = require('express');
const router = express.Router();
const { startAttempt, submitAttempt, getAttemptById, getUserAttempts, reportTabSwitch } = require('../controllers/attemptController');
const authenticate = require('../middleware/auth');
const { apiLimiter } = require('../middleware/rateLimiter');

router.use(authenticate);
router.use(apiLimiter);

router.post('/quiz/:quizId/start', startAttempt);
router.put('/:id/submit', submitAttempt);
router.get('/me', getUserAttempts);
router.get('/:id', getAttemptById);
router.patch('/:id/tab-switch', reportTabSwitch);

module.exports = router;
