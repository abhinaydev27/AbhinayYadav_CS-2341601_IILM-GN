import { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { categoryEmoji, formatTime, truncate } from '../../utils/formatters';
import { DIFFICULTY_COLORS } from '../../utils/constants';
import { toggleBookmark } from '../../services/quizService';
import { useAuth } from '../../contexts/AuthContext';
import Badge from '../common/Badge';

export default function QuizCard({ quiz, onBookmarkChange }) {
  const { isAuthenticated } = useAuth();
  const [bookmarked, setBookmarked] = useState(quiz?.isBookmarked || false);
  const [isToggling, setIsToggling] = useState(false);

  const handleBookmark = async (e) => {
    e.preventDefault();
    if (!isAuthenticated || isToggling) return;
    setIsToggling(true);
    try {
      await toggleBookmark(quiz._id);
      setBookmarked(prev => !prev);
      onBookmarkChange?.();
    } catch {}
    finally { setIsToggling(false); }
  };

  if (!quiz) return null;

  return (
    <motion.div
      whileHover={{ y: -4, scale: 1.01 }}
      transition={{ type: 'spring', stiffness: 300, damping: 20 }}
      className="group relative"
    >
      <Link to={`/quiz/${quiz._id}`}>
        <div className="glass-card overflow-hidden h-full flex flex-col hover:border-primary-500/40 transition-colors duration-300">
          {/* Thumbnail / Category visual */}
          <div className="relative h-36 bg-gradient-to-br from-primary-600/30 to-accent-500/20 flex items-center justify-center overflow-hidden">
            {quiz.thumbnail ? (
              <img src={quiz.thumbnail} alt={quiz.title} className="w-full h-full object-cover" />
            ) : (
              <span className="text-6xl opacity-60">{categoryEmoji(quiz.category)}</span>
            )}
            {/* Difficulty badge */}
            <div className="absolute top-3 left-3">
              <span className={`text-xs font-semibold px-2.5 py-1 rounded-full border capitalize ${DIFFICULTY_COLORS[quiz.difficulty] || 'text-gray-400 bg-white/10 border-white/20'}`}>
                {quiz.difficulty}
              </span>
            </div>
            {/* Bookmark button */}
            {isAuthenticated && (
              <button
                onClick={handleBookmark}
                className={`absolute top-3 right-3 p-1.5 rounded-lg transition-all ${
                  bookmarked ? 'bg-primary-500/30 text-primary-300' : 'bg-black/30 text-gray-400 hover:text-primary-300'
                }`}
              >
                {bookmarked ? '🔖' : '📌'}
              </button>
            )}
          </div>

          {/* Content */}
          <div className="p-4 flex flex-col flex-1">
            {/* Category badge */}
            <div className="flex items-center gap-2 mb-2">
              <Badge variant="primary">{quiz.category}</Badge>
            </div>

            <h3 className="font-semibold text-gray-100 text-sm leading-snug mb-1 group-hover:text-primary-300 transition-colors">
              {truncate(quiz.title, 55)}
            </h3>
            <p className="text-gray-500 text-xs leading-relaxed mb-3 line-clamp-2">
              {truncate(quiz.description, 80)}
            </p>

            {/* Stats row */}
            <div className="flex items-center gap-4 text-xs text-gray-500 mt-auto pt-3 border-t border-white/5">
              <span>❓ {quiz.questionCount || quiz.questions?.length || 0} Qs</span>
              <span>⏱ {formatTime(quiz.settings?.timeLimit || quiz.timeLimit || 0)}</span>
              <span>🎯 {quiz.attemptCount || 0} plays</span>
            </div>

            {/* Creator */}
            {quiz.createdBy && (
              <div className="flex items-center gap-2 mt-3">
                <div className="w-5 h-5 rounded-full bg-gradient-to-br from-primary-500 to-accent-500 flex items-center justify-center text-white text-[9px] font-bold">
                  {(quiz.createdBy.username || 'U')[0].toUpperCase()}
                </div>
                <span className="text-gray-600 text-xs">{quiz.createdBy.username}</span>
              </div>
            )}
          </div>
        </div>
      </Link>
    </motion.div>
  );
}
