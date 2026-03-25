import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useAuth } from '../contexts/AuthContext';
import { getUserAttempts } from '../services/attemptService';
import { getBookmarked } from '../services/quizService';
import { categoryEmoji } from '../utils/formatters';
import StatsCard from '../components/dashboard/StatsCard';
import AccuracyChart from '../components/dashboard/AccuracyChart';
import RecentActivity from '../components/dashboard/RecentActivity';
import StreakDisplay from '../components/dashboard/StreakDisplay';
import { BADGE_ICONS } from '../utils/constants';
import { StatCardSkeleton } from '../components/common/LoadingSkeleton';

const pageVariants = {
  initial: { opacity: 0, y: 20 },
  animate: { opacity: 1, y: 0 },
  exit: { opacity: 0 },
};

export default function Dashboard() {
  const { user } = useAuth();
  const [attempts, setAttempts] = useState([]);
  const [bookmarked, setBookmarked] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      setIsLoading(true);
      try {
        const [att, bm] = await Promise.allSettled([
          getUserAttempts(),
          getBookmarked(),
        ]);
        if (att.status === 'fulfilled') setAttempts(att.value.attempts || att.value || []);
        if (bm.status === 'fulfilled') setBookmarked(bm.value.quizzes || bm.value || []);
      } catch {}
      finally { setIsLoading(false); }
    };
    load();
  }, []);

  const stats = user?.stats || {};
  const avgAccuracy = stats.avgAccuracy ?? Math.round(attempts.reduce((a, att) => a + (att.percentage || 0), 0) / (attempts.length || 1));
  const bestScore = stats.bestScore ?? Math.max(0, ...attempts.map(a => a.percentage || 0));

  const quickActions = [
    { icon: '✏️', label: 'Create Quiz', to: '/quiz/create', color: 'from-primary-600 to-primary-500' },
    { icon: '🔍', label: 'Browse Quizzes', to: '/browse', color: 'from-accent-500 to-accent-400' },
    { icon: '🏆', label: 'Leaderboard', to: '/leaderboard', color: 'from-amber-500 to-orange-500' },
  ];

  return (
    <motion.div
      variants={pageVariants}
      initial="initial"
      animate="animate"
      exit="exit"
      className="min-h-screen pt-20 pb-12 px-4"
    >
      <div className="max-w-7xl mx-auto space-y-8">
        {/* Welcome header */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold text-gray-100">
              Welcome back, <span className="gradient-text">{user?.username}</span>! 👋
            </h1>
            <p className="text-gray-500 mt-1">Here's your quiz journey at a glance.</p>
          </div>
          <StreakDisplay streak={user?.streak || stats.currentStreak || 0} />
        </div>

        {/* Stats row */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {isLoading ? (
            Array.from({ length: 4 }).map((_, i) => <StatCardSkeleton key={i} />)
          ) : (
            <>
              <StatsCard icon="🎮" label="Quizzes Attempted" value={attempts.length || stats.totalAttempts || 0} color="primary" />
              <StatsCard icon="🎯" label="Avg Accuracy" value={avgAccuracy} color="accent" />
              <StatsCard icon="🏅" label="Best Score" value={bestScore} color="success" />
              <StatsCard icon="🔥" label="Day Streak" value={user?.streak || stats.currentStreak || 0} color="warning" />
            </>
          )}
        </div>

        {/* Quick actions */}
        <div className="grid grid-cols-3 gap-4">
          {quickActions.map(action => (
            <Link key={action.to} to={action.to}>
              <motion.div
                whileHover={{ y: -3, scale: 1.02 }}
                whileTap={{ scale: 0.97 }}
                className={`glass-card p-5 text-center bg-gradient-to-br ${action.color} bg-opacity-10 hover:border-white/20 transition-all cursor-pointer`}
              >
                <div className="text-3xl mb-2">{action.icon}</div>
                <p className="text-sm font-semibold text-gray-200">{action.label}</p>
              </motion.div>
            </Link>
          ))}
        </div>

        {/* Charts + Activity */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <AccuracyChart data={null} />
          <RecentActivity attempts={attempts} />
        </div>

        {/* Bookmarked quizzes */}
        {bookmarked.length > 0 && (
          <div className="glass-card p-5">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-sm font-semibold text-gray-300">🔖 Bookmarked Quizzes</h3>
              <Link to="/browse" className="text-xs text-primary-400 hover:text-primary-300">View all →</Link>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
              {bookmarked.slice(0, 3).map(quiz => (
                <Link key={quiz._id} to={`/quiz/${quiz._id}`}
                  className="flex items-center gap-3 p-3 rounded-xl bg-white/5 hover:bg-white/10 transition-all">
                  <span className="text-2xl">{quiz.category ? categoryEmoji(quiz.category) : '📚'}</span>
                  <div className="min-w-0">
                    <p className="text-sm text-gray-200 font-medium truncate">{quiz.title}</p>
                    <p className="text-xs text-gray-500">{quiz.category}</p>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        )}

        {/* Badges */}
        {user?.badges?.length > 0 && (
          <div className="glass-card p-5">
            <h3 className="text-sm font-semibold text-gray-300 mb-4">🏅 Badges Earned</h3>
            <div className="flex flex-wrap gap-3">
              {user.badges.map(badge => (
                <motion.div
                  key={badge}
                  whileHover={{ scale: 1.1 }}
                  className="glass-card px-4 py-3 text-center min-w-[80px]"
                  title={badge.replace(/_/g, ' ')}
                >
                  <div className="text-3xl mb-1">{BADGE_ICONS[badge] || '🎖'}</div>
                  <p className="text-xs text-gray-500 capitalize">{badge.replace(/_/g, ' ')}</p>
                </motion.div>
              ))}
            </div>
          </div>
        )}
      </div>
    </motion.div>
  );
}
