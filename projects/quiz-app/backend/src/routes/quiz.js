const express = require('express');
const router = express.Router();
const {
  createQuiz,
  getAllQuizzes,
  getQuizById,
  updateQuiz,
  deleteQuiz,
  getMyQuizzes,
  toggleBookmark,
  getBookmarked,
  getByShareToken,
  publishQuiz,
  getQuizStats,
} = require('../controllers/quizController');
const authenticate = require('../middleware/auth');
const requireRole = require('../middleware/roleCheck');
const { apiLimiter } = require('../middleware/rateLimiter');

router.use(apiLimiter);

// public
router.get('/', getAllQuizzes);
router.get('/share/:token', getByShareToken);
router.get('/:id', authenticate, getQuizById);

// creator or admin
router.post('/', authenticate, requireRole('creator', 'admin'), createQuiz);
router.put('/:id', authenticate, requireRole('creator', 'admin'), updateQuiz);
router.delete('/:id', authenticate, requireRole('creator', 'admin'), deleteQuiz);
router.patch('/:id/publish', authenticate, requireRole('creator', 'admin'), publishQuiz);
router.get('/:id/stats', authenticate, requireRole('creator', 'admin'), getQuizStats);

// authenticated users
router.get('/user/mine', authenticate, getMyQuizzes);
router.post('/:id/bookmark', authenticate, toggleBookmark);
router.get('/user/bookmarks', authenticate, getBookmarked);

module.exports = router;
