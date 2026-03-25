const express = require('express');
const router = express.Router();
const multer = require('multer');
const { addQuestion, updateQuestion, deleteQuestion, reorderQuestions, uploadMedia } = require('../controllers/questionController');
const authenticate = require('../middleware/auth');
const requireRole = require('../middleware/roleCheck');
const { apiLimiter } = require('../middleware/rateLimiter');

// use memory storage so we can stream directly to Cloudinary
const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 10 * 1024 * 1024 } });

router.use(apiLimiter);

router.post('/quiz/:quizId', authenticate, requireRole('creator', 'admin'), addQuestion);
router.put('/:id', authenticate, requireRole('creator', 'admin'), updateQuestion);
router.delete('/:id', authenticate, requireRole('creator', 'admin'), deleteQuestion);
router.patch('/reorder', authenticate, requireRole('creator', 'admin'), reorderQuestions);
router.post('/upload', authenticate, requireRole('creator', 'admin'), upload.single('file'), uploadMedia);

module.exports = router;
