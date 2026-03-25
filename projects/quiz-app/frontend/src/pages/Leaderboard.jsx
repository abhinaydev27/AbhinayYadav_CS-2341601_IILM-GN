import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { useAuth } from '../contexts/AuthContext';
import { getGlobalLeaderboard, getUserRank } from '../services/leaderboardService';
import LeaderboardTable from '../components/leaderboard/LeaderboardTable';
import { LEADERBOARD_PERIODS } from '../utils/constants';

const pageVariants = {
  initial: { opacity: 0, y: 20 },
  animate: { opacity: 1, y: 0 },
  exit: { opacity: 0 },
};

// Top 3 podium display
function Podium({ entries }) {
  const podiumOrder = [1, 0, 2]; // silver, gold, bronze display order
  const podiumHeight = ['h-20', 'h-28', 'h-16'];
  const medals = ['🥈', '🥇', '🥉'];
  const colors = ['from-gray-500 to-gray-400', 'from-amber-500 to-yellow-400', 'from-amber-700 to-amber-600'];

  return (
    <div className="flex items-end justify-center gap-4 mb-10">
      {podiumOrder.map((dataIndex, displayIndex) => {
        const entry = entries[dataIndex];
        if (!entry) return <div key={displayIndex} className="w-24" />;
        return (
          <motion.div
            key={dataIndex}
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: displayIndex * 0.15 }}
            className="flex flex-col items-center gap-2"
          >
            <div className="w-12 h-12 rounded-full bg-gradient-to-br from-primary-500 to-accent-500 flex items-center justify-center text-white font-bold">
              {(entry.username || entry.user?.username || 'U')[0].toUpperCase()}
            </div>
            <p className="text-xs font-semibold text-gray-300 max-w-[80px] truncate text-center">
              {entry.username || entry.user?.username}
            </p>
            <p className="text-xs font-bold text-primary-300">{entry.totalScore?.toLocaleString()}</p>
            <div className={`w-20 ${podiumHeight[displayIndex]} bg-gradient-to-b ${colors[displayIndex]} rounded-t-xl flex items-center justify-center text-2xl`}>
              {medals[displayIndex]}
            </div>
          </motion.div>
        );
      })}
    </div>
  );
}

export default function Leaderboard() {
  const { user, isAuthenticated } = useAuth();
  const [period, setPeriod] = useState('alltime');
  const [entries, setEntries] = useState([]);
  const [userRank, setUserRank] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      setIsLoading(true);
      try {
        const [lb, rank] = await Promise.allSettled([
          getGlobalLeaderboard(period),
          isAuthenticated ? getUserRank() : Promise.resolve(null),
        ]);
        if (lb.status === 'fulfilled') setEntries(lb.value.entries || lb.value || []);
        if (rank.status === 'fulfilled' && rank.value) setUserRank(rank.value);
      } catch {}
      finally { setIsLoading(false); }
    };
    load();
  }, [period, isAuthenticated]);

  const periodLabels = { alltime: 'All Time', weekly: 'This Week', daily: 'Today' };

  return (
    <motion.div
      variants={pageVariants}
      initial="initial"
      animate="animate"
      exit="exit"
      className="min-h-screen pt-24 pb-12 px-4"
    >
      <div className="max-w-3xl mx-auto">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-4xl font-black gradient-text mb-2">🏆 Leaderboard</h1>
          <p className="text-gray-500">The finest minds in QuizMaster.</p>
        </div>

        {/* Period tabs */}
        <div className="flex justify-center gap-2 mb-8">
          {LEADERBOARD_PERIODS.map(p => (
            <button key={p}
              onClick={() => setPeriod(p)}
              className={`px-5 py-2.5 rounded-xl text-sm font-medium transition-all ${
                period === p ? 'bg-primary-500 text-white shadow-lg shadow-primary-500/30' : 'glass-card text-gray-400 hover:text-gray-200'
              }`}>
              {periodLabels[p]}
            </button>
          ))}
        </div>

        {/* User's rank (if authenticated) */}
        {isAuthenticated && userRank && (
          <div className="glass-card p-4 mb-6 border-primary-500/30 flex items-center gap-4">
            <div className="text-2xl font-black text-primary-300">#{userRank.rank || '?'}</div>
            <div className="flex-1">
              <p className="text-sm font-semibold text-gray-200">Your Rank</p>
              <p className="text-xs text-gray-500">{userRank.totalScore || 0} points · {Math.round(userRank.avgAccuracy || 0)}% accuracy</p>
            </div>
          </div>
        )}

        {/* Podium */}
        {!isLoading && entries.length >= 3 && <Podium entries={entries} />}

        {/* Full table */}
        <LeaderboardTable entries={entries} isLoading={isLoading} />

        {!isLoading && !entries.length && (
          <div className="text-center py-16">
            <span className="text-6xl block mb-4">🌟</span>
            <p className="text-gray-400">No entries yet. Be the first to play!</p>
          </div>
        )}
      </div>
    </motion.div>
  );
}
