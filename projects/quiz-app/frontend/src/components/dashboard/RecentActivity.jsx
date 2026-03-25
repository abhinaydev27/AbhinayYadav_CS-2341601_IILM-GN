import { Link } from 'react-router-dom';
import { formatDate, formatScore } from '../../utils/formatters';
import { DIFFICULTY_COLORS } from '../../utils/constants';

export default function RecentActivity({ attempts = [] }) {
  if (!attempts.length) {
    return (
      <div className="glass-card p-5">
        <h3 className="text-sm font-semibold text-gray-300 mb-4">Recent Attempts</h3>
        <div className="text-center py-8">
          <span className="text-4xl mb-3 block">🎮</span>
          <p className="text-gray-500 text-sm">No quizzes attempted yet. Start playing!</p>
          <Link to="/browse" className="mt-3 inline-block text-primary-400 text-sm hover:underline">
            Browse Quizzes →
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="glass-card p-5">
      <h3 className="text-sm font-semibold text-gray-300 mb-4">Recent Attempts</h3>
      <div className="space-y-3">
        {attempts.slice(0, 5).map((attempt) => (
          <div key={attempt._id} className="flex items-center gap-3 p-3 rounded-xl bg-white/5 hover:bg-white/8 transition-colors">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-primary-600/30 to-accent-500/20 flex items-center justify-center text-lg shrink-0">
              📝
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-gray-200 text-sm font-medium truncate">{attempt.quiz?.title || 'Quiz'}</p>
              <p className="text-gray-500 text-xs">{formatDate(attempt.createdAt)}</p>
            </div>
            <div className="text-right shrink-0">
              <p className="text-sm font-bold text-primary-300">
                {Math.round(attempt.percentage || 0)}%
              </p>
              <span className={`text-xs capitalize px-1.5 py-0.5 rounded-full border ${DIFFICULTY_COLORS[attempt.quiz?.difficulty] || 'text-gray-500 bg-white/5 border-white/10'}`}>
                {attempt.quiz?.difficulty}
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
