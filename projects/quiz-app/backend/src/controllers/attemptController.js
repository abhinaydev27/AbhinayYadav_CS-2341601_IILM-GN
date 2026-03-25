const Attempt = require('../models/Attempt');
const Quiz = require('../models/Quiz');
const Question = require('../models/Question');
const User = require('../models/User');
const Leaderboard = require('../models/Leaderboard');

// fisher-yates shuffle helper
const shuffle = (arr) => {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
};

const startAttempt = async (req, res) => {
  try {
    const quiz = await Quiz.findById(req.params.quizId).populate('questions');
    if (!quiz) return res.status(404).json({ message: 'Quiz not found' });
    if (quiz.status !== 'published') return res.status(400).json({ message: 'Quiz is not available' });

    // enforce max attempts if set
    if (quiz.settings.maxAttempts > 0) {
      const count = await Attempt.countDocuments({ user: req.user._id, quiz: quiz._id });
      if (count >= quiz.settings.maxAttempts) {
        return res.status(400).json({ message: 'Maximum attempts reached' });
      }
    }

    // create an in-progress attempt record
    const attempt = await Attempt.create({
      user: req.user._id,
      quiz: quiz._id,
      deviceInfo: {
        userAgent: req.headers['user-agent'] || '',
        platform: req.body.platform || '',
      },
    });

    // prepare questions: shuffle if requested and strip correct-answer flags
    let questions = quiz.questions.map((q) => q.toObject());
    if (quiz.settings.shuffleQuestions) questions = shuffle(questions);

    questions = questions.map((q) => {
      let opts = q.options || [];
      if (quiz.settings.shuffleOptions) opts = shuffle(opts);
      return {
        ...q,
        options: opts.map(({ text }) => ({ text })),
        blanks: undefined, // hide fill-blank answers
      };
    });

    res.status(201).json({
      attemptId: attempt._id,
      quiz: {
        _id: quiz._id,
        title: quiz.title,
        settings: quiz.settings,
        questions,
      },
    });
  } catch (err) {
    res.status(500).json({ message: 'Failed to start attempt', error: err.message });
  }
};

const submitAttempt = async (req, res) => {
  try {
    const attempt = await Attempt.findById(req.params.id);
    if (!attempt) return res.status(404).json({ message: 'Attempt not found' });
    if (attempt.user.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized' });
    }
    if (attempt.completedAt) return res.status(400).json({ message: 'Attempt already submitted' });

    const quiz = await Quiz.findById(attempt.quiz);
    // fetch full questions including correct answers for scoring
    const questions = await Question.find({ quiz: quiz._id });
    const questionMap = new Map(questions.map((q) => [q._id.toString(), q]));

    const { answers = [], timeTaken = 0 } = req.body;
    let score = 0;
    let maxScore = 0;

    // score each answer against correct options
    const scoredAnswers = answers.map((ans) => {
      const question = questionMap.get(ans.question?.toString());
      if (!question) return ans;

      maxScore += question.points;
      let isCorrect = false;
      let pointsEarned = 0;

      if (question.type === 'mcq' || question.type === 'true-false') {
        const correctIdx = question.options.findIndex((o) => o.isCorrect);
        isCorrect = ans.selectedOptions?.[0] === correctIdx;
      } else if (question.type === 'multi-correct') {
        const correctIdxs = question.options
          .map((o, i) => (o.isCorrect ? i : -1))
          .filter((i) => i !== -1)
          .sort();
        const selected = [...(ans.selectedOptions || [])].sort();
        isCorrect = JSON.stringify(correctIdxs) === JSON.stringify(selected);
      } else if (question.type === 'fill-blank') {
        const expected = (question.blanks || []).map((b) => b.toLowerCase().trim());
        // accept either an array of blank answers or a comma-separated string
        const rawAnswers = Array.isArray(ans.blankAnswers)
          ? ans.blankAnswers
          : (ans.textAnswer || '').split(',');
        const given = rawAnswers.map((s) => s.toLowerCase().trim());
        isCorrect = JSON.stringify(expected) === JSON.stringify(given);
      }

      if (isCorrect) {
        pointsEarned = question.points;
        score += pointsEarned;
      }

      return { ...ans, isCorrect, pointsEarned };
    });

    const percentage = maxScore > 0 ? (score / maxScore) * 100 : 0;
    const passed = percentage >= (quiz.settings.passingScore || 60);

    attempt.answers = scoredAnswers;
    attempt.score = score;
    attempt.maxScore = maxScore;
    attempt.percentage = percentage;
    attempt.timeTaken = timeTaken;
    attempt.passed = passed;
    attempt.completedAt = new Date();
    await attempt.save();

    // update quiz aggregate stats
    const allAttempts = await Attempt.find({ quiz: quiz._id, completedAt: { $ne: null } });
    quiz.stats.totalAttempts = allAttempts.length;
    quiz.stats.avgScore =
      allAttempts.reduce((sum, a) => sum + a.percentage, 0) / allAttempts.length;
    quiz.stats.avgCompletionTime =
      allAttempts.reduce((sum, a) => sum + a.timeTaken, 0) / allAttempts.length;
    await quiz.save();

    // update user stats
    const user = await User.findById(req.user._id);
    user.stats.quizzesAttempted += 1;
    user.stats.totalScore += score;
    const allUserAttempts = await Attempt.find({ user: user._id, completedAt: { $ne: null } });
    user.stats.avgAccuracy =
      allUserAttempts.reduce((sum, a) => sum + a.percentage, 0) / allUserAttempts.length;

    // streak logic: consecutive days with at least one completed quiz
    const today = new Date().setHours(0, 0, 0, 0);
    const lastActive = user.stats.lastActiveDate
      ? new Date(user.stats.lastActiveDate).setHours(0, 0, 0, 0)
      : null;
    const dayMs = 86400000;

    if (!lastActive || today - lastActive > dayMs) {
      user.stats.currentStreak = today - lastActive === dayMs ? user.stats.currentStreak + 1 : 1;
    }
    if (user.stats.currentStreak > user.stats.bestStreak) {
      user.stats.bestStreak = user.stats.currentStreak;
    }
    user.stats.lastActiveDate = new Date();
    await user.save();

    // update leaderboard
    await updateLeaderboard(quiz._id, user._id, score, percentage, timeTaken);

    res.json({ attempt, score, maxScore, percentage, passed });
  } catch (err) {
    res.status(500).json({ message: 'Failed to submit attempt', error: err.message });
  }
};

// helper: upsert leaderboard entry for this user/quiz
const updateLeaderboard = async (quizId, userId, score, percentage, timeTaken) => {
  try {
    let lb = await Leaderboard.findOne({ quiz: quizId, period: 'alltime' });
    if (!lb) lb = new Leaderboard({ quiz: quizId, period: 'alltime', entries: [] });

    const existing = lb.entries.find((e) => e.user.toString() === userId.toString());
    if (!existing || score > existing.score) {
      lb.entries = lb.entries.filter((e) => e.user.toString() !== userId.toString());
      lb.entries.push({ rank: 0, user: userId, score, percentage, timeTaken, attempts: 1, updatedAt: new Date() });
    } else {
      existing.attempts += 1;
    }

    // re-rank: sort by score desc, then timeTaken asc
    lb.entries.sort((a, b) => b.score - a.score || a.timeTaken - b.timeTaken);
    lb.entries.forEach((e, i) => { e.rank = i + 1; });
    lb.lastUpdated = new Date();
    await lb.save();
  } catch (err) {
    console.error('Leaderboard update failed:', err.message);
  }
};

const getAttemptById = async (req, res) => {
  try {
    const attempt = await Attempt.findById(req.params.id)
      .populate('quiz', 'title')
      .populate('answers.question');
    if (!attempt) return res.status(404).json({ message: 'Attempt not found' });

    const isOwner =
      attempt.user.toString() === req.user._id.toString() || req.user.role === 'admin';
    if (!isOwner) return res.status(403).json({ message: 'Not authorized' });

    res.json({ attempt });
  } catch (err) {
    res.status(500).json({ message: 'Failed to fetch attempt', error: err.message });
  }
};

const getUserAttempts = async (req, res) => {
  try {
    const { page = 1, limit = 10 } = req.query;
    const skip = (Number(page) - 1) * Number(limit);

    const [attempts, total] = await Promise.all([
      Attempt.find({ user: req.user._id, completedAt: { $ne: null } })
        .sort('-completedAt')
        .skip(skip)
        .limit(Number(limit))
        .populate('quiz', 'title category difficulty'),
      Attempt.countDocuments({ user: req.user._id, completedAt: { $ne: null } }),
    ]);

    res.json({ attempts, total, page: Number(page), pages: Math.ceil(total / limit) });
  } catch (err) {
    res.status(500).json({ message: 'Failed to fetch attempts', error: err.message });
  }
};

const reportTabSwitch = async (req, res) => {
  try {
    const attempt = await Attempt.findById(req.params.id);
    if (!attempt) return res.status(404).json({ message: 'Attempt not found' });
    if (attempt.user.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized' });
    }

    attempt.tabSwitchCount += 1;
    await attempt.save();
    res.json({ tabSwitchCount: attempt.tabSwitchCount });
  } catch (err) {
    res.status(500).json({ message: 'Failed to report tab switch', error: err.message });
  }
};

module.exports = {
  startAttempt,
  submitAttempt,
  getAttemptById,
  getUserAttempts,
  reportTabSwitch,
};
