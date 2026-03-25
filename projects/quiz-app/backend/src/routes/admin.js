const express = require('express');
const router = express.Router();
const {
  getAllUsers,
  toggleUserStatus,
  updateUserRole,
  getAllQuizzesAdmin,
  moderateQuiz,
  getPlatformStats,
  deleteUser,
} = require('../controllers/adminController');
const authenticate = require('../middleware/auth');
const requireRole = require('../middleware/roleCheck');

// all admin routes require authentication + admin role
router.use(authenticate, requireRole('admin'));

router.get('/stats', getPlatformStats);
router.get('/users', getAllUsers);
router.patch('/users/:id/status', toggleUserStatus);
router.patch('/users/:id/role', updateUserRole);
router.delete('/users/:id', deleteUser);
router.get('/quizzes', getAllQuizzesAdmin);
router.patch('/quizzes/:id/moderate', moderateQuiz);

module.exports = router;
