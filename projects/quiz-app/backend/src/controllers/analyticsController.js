const Attempt = require('../models/Attempt');
const Quiz = require('../models/Quiz');
const User = require('../models/User');

const getUserAnalytics = async (req, res) => {
  try {
    const userId = req.user._id;

    // all completed attempts for this user
    const attempts = await Attempt.find({ user: userId, completedAt: { $ne: null } })
      .sort('completedAt')
      .populate('quiz', 'title category difficulty');

    // accuracy over time (one data point per attempt)
    const accuracyTimeline = attempts.map((a) => ({
      date: a.completedAt,
      percentage: a.percentage,
      quizTitle: a.quiz?.title,
    }));

    // category breakdown: avg accuracy per category
    const categoryMap = {};
    attempts.forEach((a) => {
      const cat = a.quiz?.category || 'Unknown';
      if (!categoryMap[cat]) categoryMap[cat] = { total: 0, count: 0 };
      categoryMap[cat].total += a.percentage;
      categoryMap[cat].count += 1;
    });
    const categoryBreakdown = Object.entries(categoryMap).map(([category, data]) => ({
      category,
      avgAccuracy: data.total / data.count,
      attempts: data.count,
    }));

    // recent activity: last 10 attempts
    const recentActivity = attempts.slice(-10).reverse();

    res.json({ accuracyTimeline, categoryBreakdown, recentActivity, stats: req.user.stats });
  } catch (err) {
    res.status(500).json({ message: 'Failed to fetch analytics', error: err.message });
  }
};

const getAdminAnalytics = async (req, res) => {
  try {
    const [totalUsers, totalQuizzes, totalAttempts, popularQuizzes] = await Promise.all([
      User.countDocuments(),
      Quiz.countDocuments(),
      Attempt.countDocuments({ completedAt: { $ne: null } }),
      Quiz.find({ status: 'published' })
        .sort('-stats.totalAttempts')
        .limit(10)
        .select('title category stats.totalAttempts stats.avgScore'),
    ]);

    res.json({ totalUsers, totalQuizzes, totalAttempts, popularQuizzes });
  } catch (err) {
    res.status(500).json({ message: 'Failed to fetch admin analytics', error: err.message });
  }
};

const getQuizAnalytics = async (req, res) => {
  try {
    const { quizId } = req.params;
    const attempts = await Attempt.find({ quiz: quizId, completedAt: { $ne: null } });

    if (attempts.length === 0) {
      return res.json({ totalAttempts: 0, avgScore: 0, passRate: 0, avgTimeTaken: 0 });
    }

    const totalAttempts = attempts.length;
    const avgScore = attempts.reduce((s, a) => s + a.percentage, 0) / totalAttempts;
    const passRate = (attempts.filter((a) => a.passed).length / totalAttempts) * 100;
    const avgTimeTaken = attempts.reduce((s, a) => s + a.timeTaken, 0) / totalAttempts;

    // score distribution buckets: 0-20, 20-40, 40-60, 60-80, 80-100
    const distribution = [0, 0, 0, 0, 0];
    attempts.forEach((a) => {
      const bucket = Math.min(4, Math.floor(a.percentage / 20));
      distribution[bucket] += 1;
    });

    res.json({ totalAttempts, avgScore, passRate, avgTimeTaken, distribution });
  } catch (err) {
    res.status(500).json({ message: 'Failed to fetch quiz analytics', error: err.message });
  }
};

module.exports = { getUserAnalytics, getAdminAnalytics, getQuizAnalytics };
