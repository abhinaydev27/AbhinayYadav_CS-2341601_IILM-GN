const Leaderboard = require('../models/Leaderboard');

const getGlobalLeaderboard = async (req, res) => {
  try {
    const { period = 'alltime', limit = 100 } = req.query;

    let lb = await Leaderboard.findOne({ quiz: null, period }).populate(
      'entries.user',
      'username avatar stats'
    );

    if (!lb) return res.json({ entries: [], period });

    res.json({
      entries: lb.entries.slice(0, Number(limit)),
      period,
      lastUpdated: lb.lastUpdated,
    });
  } catch (err) {
    res.status(500).json({ message: 'Failed to fetch leaderboard', error: err.message });
  }
};

const getQuizLeaderboard = async (req, res) => {
  try {
    const { period = 'alltime', limit = 50 } = req.query;
    const { quizId } = req.params;

    const lb = await Leaderboard.findOne({ quiz: quizId, period }).populate(
      'entries.user',
      'username avatar'
    );

    if (!lb) return res.json({ entries: [], period, quizId });

    res.json({
      entries: lb.entries.slice(0, Number(limit)),
      period,
      quizId,
      lastUpdated: lb.lastUpdated,
    });
  } catch (err) {
    res.status(500).json({ message: 'Failed to fetch quiz leaderboard', error: err.message });
  }
};

const getUserRank = async (req, res) => {
  try {
    const { quizId, period = 'alltime' } = req.query;
    const userId = req.user._id.toString();

    const lb = await Leaderboard.findOne({ quiz: quizId || null, period });
    if (!lb) return res.json({ rank: null });

    const entry = lb.entries.find((e) => e.user.toString() === userId);
    if (!entry) return res.json({ rank: null });

    res.json({ rank: entry.rank, score: entry.score, percentage: entry.percentage });
  } catch (err) {
    res.status(500).json({ message: 'Failed to fetch user rank', error: err.message });
  }
};

module.exports = { getGlobalLeaderboard, getQuizLeaderboard, getUserRank };
