const express = require('express');
const router = express.Router();
const { getGlobalLeaderboard, getQuizLeaderboard, getUserRank } = require('../controllers/leaderboardController');
const authenticate = require('../middleware/auth');
const { apiLimiter } = require('../middleware/rateLimiter');

router.use(apiLimiter);

router.get('/global', getGlobalLeaderboard);
router.get('/quiz/:quizId', getQuizLeaderboard);
router.get('/rank', authenticate, getUserRank);

module.exports = router;
