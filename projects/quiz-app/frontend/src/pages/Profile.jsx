import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useAuth } from '../contexts/AuthContext';
import { useToast } from '../contexts/ToastContext';
import { fetchCurrentUser } from '../services/authService';
import { getMyQuizzes } from '../services/quizService';
import { getUserAttempts } from '../services/attemptService';
import { getInitials, formatDate, formatPercentage } from '../utils/formatters';
import { BADGE_ICONS } from '../utils/constants';
import QuizCard from '../components/quiz/QuizCard';
import Badge from '../components/common/Badge';

const pageVariants = {
  initial: { opacity: 0, y: 20 },
  animate: { opacity: 1, y: 0 },
  exit: { opacity: 0 },
};

const BADGE_DESCRIPTIONS = {
  first_quiz: 'Completed your very first quiz!',
  perfect_score: 'Scored 100% on a quiz!',
  speed_demon: 'Finished a quiz in record time!',
  knowledge_master: 'Reached the top of the leaderboard!',
  streak_7: 'Maintained a 7-day streak!',
  streak_30: 'Maintained a 30-day streak!',
};

export default function Profile() {
  const { username } = useParams();
  const { user: currentUser, isAuthenticated, updateUser } = useAuth();
  const toast = useToast();
  const [profileUser, setProfileUser] = useState(null);
  const [myQuizzes, setMyQuizzes] = useState([]);
  const [recentAttempts, setRecentAttempts] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isEditingBio, setIsEditingBio] = useState(false);
  const [bio, setBio] = useState('');
  const [tooltipBadge, setTooltipBadge] = useState(null);

  const isOwnProfile = !username || username === currentUser?.username;

  useEffect(() => {
    const load = async () => {
      setIsLoading(true);
      try {
        if (isOwnProfile) {
          setProfileUser(currentUser);
          setBio(currentUser?.bio || '');
          const [quizzes, attempts] = await Promise.allSettled([
            getMyQuizzes(),
            getUserAttempts(),
          ]);
          if (quizzes.status === 'fulfilled') setMyQuizzes(quizzes.value.quizzes || quizzes.value || []);
          if (attempts.status === 'fulfilled') setRecentAttempts(attempts.value.attempts || attempts.value || []);
        } else {
          // Public profile — show limited info
          setProfileUser({ username, bio: '' });
        }
      } catch {}
      finally { setIsLoading(false); }
    };
    load();
  }, [username, isOwnProfile, currentUser]);

  const user = profileUser || currentUser;
  const stats = user?.stats || {};

  if (isLoading) return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="w-10 h-10 border-4 border-primary-500 border-t-transparent rounded-full animate-spin" />
    </div>
  );

  return (
    <motion.div
      variants={pageVariants}
      initial="initial"
      animate="animate"
      exit="exit"
      className="min-h-screen pt-16 pb-12"
    >
      {/* Cover / header area */}
      <div className="h-48 bg-gradient-to-r from-primary-700 via-primary-600 to-accent-600 relative overflow-hidden">
        <div className="absolute inset-0 bg-black/20" />
        <div className="absolute -bottom-8 -right-8 w-48 h-48 bg-white/10 rounded-full blur-2xl" />
        <div className="absolute -top-8 -left-8 w-32 h-32 bg-white/10 rounded-full blur-xl" />
      </div>

      <div className="max-w-5xl mx-auto px-4">
        {/* Avatar + name section */}
        <div className="flex flex-col sm:flex-row items-start gap-5 -mt-12 mb-8">
          <div className="relative">
            <div className="w-24 h-24 rounded-2xl bg-gradient-to-br from-primary-500 to-accent-500 flex items-center justify-center text-white text-3xl font-bold border-4 border-[#0F0F1A] shadow-xl">
              {user?.avatar ? (
                <img src={user.avatar} alt="" className="w-full h-full rounded-xl object-cover" />
              ) : (
                getInitials(user?.username || 'U')
              )}
            </div>
          </div>

          <div className="flex-1 pt-4 sm:pt-14">
            <div className="flex flex-wrap items-center gap-3">
              <h1 className="text-2xl font-bold text-gray-100">{user?.username}</h1>
              {user?.role === 'admin' && <Badge variant="warning" size="xs">Admin</Badge>}
              {user?.role === 'creator' && <Badge variant="primary" size="xs">Creator</Badge>}
            </div>
            <p className="text-gray-500 text-sm mt-1">{user?.email}</p>
            <p className="text-gray-400 text-sm mt-1">Member since {formatDate(user?.createdAt || new Date())}</p>

            {isEditingBio ? (
              <div className="mt-3 flex gap-2 items-start">
                <textarea
                  value={bio}
                  onChange={(e) => setBio(e.target.value)}
                  className="input-field text-sm py-2 resize-none max-w-xs"
                  rows={2}
                  placeholder="Tell us about yourself..."
                />
                <div className="flex gap-1">
                  <button className="text-xs text-emerald-400 px-2 py-1 bg-emerald-400/10 rounded-lg hover:bg-emerald-400/20"
                    onClick={() => { updateUser({ bio }); setIsEditingBio(false); toast.success('Bio updated!'); }}>
                    Save
                  </button>
                  <button className="text-xs text-gray-500 px-2 py-1 hover:bg-white/10 rounded-lg"
                    onClick={() => setIsEditingBio(false)}>
                    Cancel
                  </button>
                </div>
              </div>
            ) : (
              <div className="mt-2 flex items-center gap-2">
                <p className="text-gray-400 text-sm">{user?.bio || (isOwnProfile ? 'No bio yet.' : '')}</p>
                {isOwnProfile && (
                  <button onClick={() => setIsEditingBio(true)}
                    className="text-xs text-gray-600 hover:text-primary-400 transition-colors">
                    ✏️ Edit
                  </button>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Stats grid */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          {[
            { icon: '🎮', label: 'Quizzes Played', value: stats.totalAttempts || recentAttempts.length || 0 },
            { icon: '🎯', label: 'Avg Accuracy', value: formatPercentage(stats.avgAccuracy || 0) },
            { icon: '🔥', label: 'Current Streak', value: `${user?.streak || stats.currentStreak || 0} days` },
            { icon: '✏️', label: 'Quizzes Created', value: myQuizzes.length || 0 },
          ].map(stat => (
            <motion.div
              key={stat.label}
              whileHover={{ y: -2 }}
              className="glass-card p-4 text-center"
            >
              <p className="text-2xl font-bold text-gray-100 mb-1">{stat.value}</p>
              <p className="text-xs text-gray-500">{stat.icon} {stat.label}</p>
            </motion.div>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Main content */}
          <div className="lg:col-span-2 space-y-6">
            {/* Recent activity */}
            {recentAttempts.length > 0 && (
              <div className="glass-card p-5">
                <h3 className="text-sm font-semibold text-gray-300 mb-4">📋 Recent Activity</h3>
                <div className="space-y-3">
                  {recentAttempts.slice(0, 6).map(att => (
                    <div key={att._id} className="flex items-center gap-3 p-3 rounded-xl bg-white/5">
                      <span className="text-xl">📝</span>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm text-gray-200 truncate">{att.quiz?.title || 'Quiz'}</p>
                        <p className="text-xs text-gray-500">{formatDate(att.createdAt)}</p>
                      </div>
                      <span className="text-sm font-bold text-primary-300">{Math.round(att.percentage || 0)}%</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Created quizzes */}
            {isOwnProfile && myQuizzes.length > 0 && (
              <div>
                <h3 className="text-sm font-semibold text-gray-300 mb-4">🎨 My Quizzes</h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {myQuizzes.slice(0, 4).map(quiz => (
                    <QuizCard key={quiz._id} quiz={quiz} />
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Badges */}
          <div className="space-y-5">
            <div className="glass-card p-5">
              <h3 className="text-sm font-semibold text-gray-300 mb-4">🏅 Badges ({user?.badges?.length || 0})</h3>
              {user?.badges?.length ? (
                <div className="grid grid-cols-3 gap-3">
                  {user.badges.map(badge => (
                    <div
                      key={badge}
                      className="relative glass-card p-3 text-center cursor-pointer hover:border-primary-500/40 transition-all"
                      onMouseEnter={() => setTooltipBadge(badge)}
                      onMouseLeave={() => setTooltipBadge(null)}
                    >
                      <div className="text-3xl mb-1">{BADGE_ICONS[badge] || '🎖'}</div>
                      <p className="text-xs text-gray-500 capitalize leading-tight">{badge.replace(/_/g, ' ')}</p>
                      {tooltipBadge === badge && (
                        <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 w-40 bg-[#1a1a2e] border border-white/10 rounded-xl p-2 text-xs text-gray-300 z-10 shadow-xl">
                          {BADGE_DESCRIPTIONS[badge] || 'Achievement unlocked!'}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-6">
                  <span className="text-4xl block mb-2">🎯</span>
                  <p className="text-gray-600 text-xs">No badges yet. Keep playing!</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
