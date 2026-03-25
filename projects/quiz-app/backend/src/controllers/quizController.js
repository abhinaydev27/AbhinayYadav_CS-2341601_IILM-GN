const Quiz = require('../models/Quiz');
const Question = require('../models/Question');
const User = require('../models/User');

const createQuiz = async (req, res) => {
  try {
    const quiz = await Quiz.create({ ...req.body, creator: req.user._id });
    res.status(201).json({ quiz });
  } catch (err) {
    res.status(500).json({ message: 'Failed to create quiz', error: err.message });
  }
};

const getAllQuizzes = async (req, res) => {
  try {
    const { page = 1, limit = 12, category, difficulty, tags, search, sort = '-createdAt' } = req.query;
    const filter = { status: 'published', 'settings.isPublic': true };

    if (category) filter.category = category;
    if (difficulty) filter.difficulty = difficulty;
    if (tags) filter.tags = { $in: tags.split(',') };
    if (search) filter.$text = { $search: search };

    const skip = (Number(page) - 1) * Number(limit);
    const [quizzes, total] = await Promise.all([
      Quiz.find(filter)
        .sort(sort)
        .skip(skip)
        .limit(Number(limit))
        .populate('creator', 'username avatar'),
      Quiz.countDocuments(filter),
    ]);

    res.json({ quizzes, total, page: Number(page), pages: Math.ceil(total / limit) });
  } catch (err) {
    res.status(500).json({ message: 'Failed to fetch quizzes', error: err.message });
  }
};

const getQuizById = async (req, res) => {
  try {
    const quiz = await Quiz.findById(req.params.id)
      .populate('creator', 'username avatar')
      .populate('questions');

    if (!quiz) return res.status(404).json({ message: 'Quiz not found' });

    const isOwner =
      req.user &&
      (quiz.creator._id.toString() === req.user._id.toString() || req.user.role === 'admin');

    // hide correct answers from non-owners while taking the quiz
    if (!isOwner) {
      quiz.questions = quiz.questions.map((q) => {
        const qObj = q.toObject();
        qObj.options = qObj.options.map(({ text }) => ({ text }));
        delete qObj.blanks;
        return qObj;
      });
    }

    res.json({ quiz });
  } catch (err) {
    res.status(500).json({ message: 'Failed to fetch quiz', error: err.message });
  }
};

const updateQuiz = async (req, res) => {
  try {
    const quiz = await Quiz.findById(req.params.id);
    if (!quiz) return res.status(404).json({ message: 'Quiz not found' });

    const isOwner =
      quiz.creator.toString() === req.user._id.toString() || req.user.role === 'admin';
    if (!isOwner) return res.status(403).json({ message: 'Not authorized' });

    Object.assign(quiz, req.body);
    await quiz.save();
    res.json({ quiz });
  } catch (err) {
    res.status(500).json({ message: 'Failed to update quiz', error: err.message });
  }
};

const deleteQuiz = async (req, res) => {
  try {
    const quiz = await Quiz.findById(req.params.id);
    if (!quiz) return res.status(404).json({ message: 'Quiz not found' });

    const isOwner =
      quiz.creator.toString() === req.user._id.toString() || req.user.role === 'admin';
    if (!isOwner) return res.status(403).json({ message: 'Not authorized' });

    await Question.deleteMany({ quiz: quiz._id });
    await quiz.deleteOne();
    res.json({ message: 'Quiz deleted' });
  } catch (err) {
    res.status(500).json({ message: 'Failed to delete quiz', error: err.message });
  }
};

const getMyQuizzes = async (req, res) => {
  try {
    const quizzes = await Quiz.find({ creator: req.user._id }).sort('-createdAt');
    res.json({ quizzes });
  } catch (err) {
    res.status(500).json({ message: 'Failed to fetch your quizzes', error: err.message });
  }
};

const toggleBookmark = async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    const quizId = req.params.id;
    const index = user.bookmarks.findIndex((b) => b.toString() === quizId);

    if (index === -1) {
      user.bookmarks.push(quizId);
    } else {
      user.bookmarks.splice(index, 1);
    }

    await user.save();
    res.json({ bookmarked: index === -1, bookmarks: user.bookmarks });
  } catch (err) {
    res.status(500).json({ message: 'Failed to toggle bookmark', error: err.message });
  }
};

const getBookmarked = async (req, res) => {
  try {
    const user = await User.findById(req.user._id).populate({
      path: 'bookmarks',
      populate: { path: 'creator', select: 'username avatar' },
    });
    res.json({ quizzes: user.bookmarks });
  } catch (err) {
    res.status(500).json({ message: 'Failed to fetch bookmarks', error: err.message });
  }
};

const getByShareToken = async (req, res) => {
  try {
    const quiz = await Quiz.findOne({ shareToken: req.params.token })
      .populate('creator', 'username avatar')
      .populate('questions');
    if (!quiz) return res.status(404).json({ message: 'Quiz not found' });
    res.json({ quiz });
  } catch (err) {
    res.status(500).json({ message: 'Failed to fetch quiz', error: err.message });
  }
};

const publishQuiz = async (req, res) => {
  try {
    const quiz = await Quiz.findById(req.params.id);
    if (!quiz) return res.status(404).json({ message: 'Quiz not found' });

    const isOwner =
      quiz.creator.toString() === req.user._id.toString() || req.user.role === 'admin';
    if (!isOwner) return res.status(403).json({ message: 'Not authorized' });

    if (quiz.questions.length === 0) {
      return res.status(400).json({ message: 'Add at least one question before publishing' });
    }

    quiz.status = 'published';
    await quiz.save();
    res.json({ quiz });
  } catch (err) {
    res.status(500).json({ message: 'Failed to publish quiz', error: err.message });
  }
};

const getQuizStats = async (req, res) => {
  try {
    const quiz = await Quiz.findById(req.params.id).select('stats title');
    if (!quiz) return res.status(404).json({ message: 'Quiz not found' });
    res.json({ stats: quiz.stats, title: quiz.title });
  } catch (err) {
    res.status(500).json({ message: 'Failed to fetch stats', error: err.message });
  }
};

module.exports = {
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
};
