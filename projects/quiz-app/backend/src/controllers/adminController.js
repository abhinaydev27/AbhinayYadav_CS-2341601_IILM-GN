const User = require('../models/User');
const Quiz = require('../models/Quiz');
const Attempt = require('../models/Attempt');

const getAllUsers = async (req, res) => {
  try {
    const { page = 1, limit = 20, search } = req.query;
    const filter = {};
    if (search) {
      filter.$or = [
        { username: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } },
      ];
    }

    const skip = (Number(page) - 1) * Number(limit);
    const [users, total] = await Promise.all([
      User.find(filter).select('-password').sort('-createdAt').skip(skip).limit(Number(limit)),
      User.countDocuments(filter),
    ]);

    res.json({ users, total, page: Number(page), pages: Math.ceil(total / limit) });
  } catch (err) {
    res.status(500).json({ message: 'Failed to fetch users', error: err.message });
  }
};

const toggleUserStatus = async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ message: 'User not found' });

    user.isActive = !user.isActive;
    await user.save();
    res.json({ isActive: user.isActive, message: `User ${user.isActive ? 'activated' : 'deactivated'}` });
  } catch (err) {
    res.status(500).json({ message: 'Failed to toggle user status', error: err.message });
  }
};

const updateUserRole = async (req, res) => {
  try {
    const { role } = req.body;
    if (!['player', 'creator', 'admin'].includes(role)) {
      return res.status(400).json({ message: 'Invalid role' });
    }

    const user = await User.findByIdAndUpdate(req.params.id, { role }, { new: true }).select('-password');
    if (!user) return res.status(404).json({ message: 'User not found' });

    res.json({ user });
  } catch (err) {
    res.status(500).json({ message: 'Failed to update role', error: err.message });
  }
};

const getAllQuizzesAdmin = async (req, res) => {
  try {
    const { page = 1, limit = 20, status } = req.query;
    const filter = status ? { status } : {};
    const skip = (Number(page) - 1) * Number(limit);

    const [quizzes, total] = await Promise.all([
      Quiz.find(filter)
        .sort('-createdAt')
        .skip(skip)
        .limit(Number(limit))
        .populate('creator', 'username email'),
      Quiz.countDocuments(filter),
    ]);

    res.json({ quizzes, total, page: Number(page), pages: Math.ceil(total / limit) });
  } catch (err) {
    res.status(500).json({ message: 'Failed to fetch quizzes', error: err.message });
  }
};

const moderateQuiz = async (req, res) => {
  try {
    const { action } = req.body; // approve | reject | archive
    const statusMap = { approve: 'published', reject: 'draft', archive: 'archived' };

    if (!statusMap[action]) return res.status(400).json({ message: 'Invalid action' });

    const quiz = await Quiz.findByIdAndUpdate(
      req.params.id,
      { status: statusMap[action] },
      { new: true }
    );
    if (!quiz) return res.status(404).json({ message: 'Quiz not found' });

    res.json({ quiz, message: `Quiz ${action}d` });
  } catch (err) {
    res.status(500).json({ message: 'Moderation failed', error: err.message });
  }
};

const getPlatformStats = async (req, res) => {
  try {
    const [totalUsers, activeUsers, totalQuizzes, publishedQuizzes, totalAttempts] =
      await Promise.all([
        User.countDocuments(),
        User.countDocuments({ isActive: true }),
        Quiz.countDocuments(),
        Quiz.countDocuments({ status: 'published' }),
        Attempt.countDocuments({ completedAt: { $ne: null } }),
      ]);

    res.json({ totalUsers, activeUsers, totalQuizzes, publishedQuizzes, totalAttempts });
  } catch (err) {
    res.status(500).json({ message: 'Failed to fetch stats', error: err.message });
  }
};

const deleteUser = async (req, res) => {
  try {
    const user = await User.findByIdAndDelete(req.params.id);
    if (!user) return res.status(404).json({ message: 'User not found' });
    res.json({ message: 'User deleted' });
  } catch (err) {
    res.status(500).json({ message: 'Failed to delete user', error: err.message });
  }
};

module.exports = {
  getAllUsers,
  toggleUserStatus,
  updateUserRole,
  getAllQuizzesAdmin,
  moderateQuiz,
  getPlatformStats,
  deleteUser,
};
