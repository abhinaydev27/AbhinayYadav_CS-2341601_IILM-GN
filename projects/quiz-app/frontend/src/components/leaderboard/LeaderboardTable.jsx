import { motion } from 'framer-motion';
import { useAuth } from '../../contexts/AuthContext';
import { formatPercentage } from '../../utils/formatters';
import RankBadge from './RankBadge';

export default function LeaderboardTable({ entries = [], isLoading = false }) {
  const { user } = useAuth();

  if (isLoading) {
    return (
      <div className="space-y-3">
        {Array.from({ length: 8 }).map((_, i) => (
          <div key={i} className="h-16 rounded-xl bg-white/5 animate-pulse shimmer" />
        ))}
      </div>
    );
  }

  return (
    <div className="space-y-2">
      {entries.map((entry, i) => {
        const isCurrentUser = entry.user?._id === user?._id || entry.username === user?.username;
        return (
          <motion.div
            key={entry._id || i}
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: i * 0.05 }}
            className={`flex items-center gap-4 p-4 rounded-xl transition-all ${
              isCurrentUser
                ? 'bg-primary-500/10 border border-primary-500/30'
                : 'glass-card hover:bg-white/8'
            }`}
          >
            <RankBadge rank={entry.rank || i + 1} />

            {/* Avatar */}
            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-primary-500 to-accent-500 flex items-center justify-center text-white font-bold text-sm shrink-0">
              {entry.user?.avatar ? (
                <img src={entry.user.avatar} alt="" className="w-full h-full rounded-full object-cover" />
              ) : (
                (entry.username || entry.user?.username || 'U')[0].toUpperCase()
              )}
            </div>

            <div className="flex-1 min-w-0">
              <p className={`font-semibold text-sm truncate ${isCurrentUser ? 'text-primary-300' : 'text-gray-200'}`}>
                {entry.username || entry.user?.username} {isCurrentUser && '(You)'}
              </p>
              <p className="text-gray-500 text-xs">{entry.quizzesPlayed || 0} quizzes played</p>
            </div>

            <div className="text-right shrink-0">
              <p className="font-bold text-gray-100 text-sm">{entry.totalScore?.toLocaleString() || 0}</p>
              <p className="text-gray-500 text-xs">{formatPercentage(entry.avgAccuracy || 0)} avg</p>
            </div>
          </motion.div>
        );
      })}
    </div>
  );
}
