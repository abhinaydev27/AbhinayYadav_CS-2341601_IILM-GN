import { motion } from 'framer-motion';
import { categoryEmoji, formatDate } from '../../utils/formatters';
import Badge from '../common/Badge';

export default function QuizModerationCard({ quiz, onPublish, onArchive, onDelete }) {
  return (
    <motion.div
      whileHover={{ y: -2 }}
      className="glass-card p-4 flex flex-col gap-3"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-white/10 flex items-center justify-center text-xl">
            {categoryEmoji(quiz.category)}
          </div>
          <div>
            <p className="text-gray-200 text-sm font-semibold">{quiz.title}</p>
            <p className="text-gray-500 text-xs">by {quiz.createdBy?.username} · {formatDate(quiz.createdAt)}</p>
          </div>
        </div>
        <Badge variant={quiz.status === 'published' ? 'success' : quiz.status === 'archived' ? 'error' : 'warning'}>
          {quiz.status || 'draft'}
        </Badge>
      </div>

      <div className="flex items-center gap-3 text-xs text-gray-500">
        <span>❓ {quiz.questionCount || 0} Qs</span>
        <span>🎯 {quiz.attemptCount || 0} plays</span>
        <Badge variant={quiz.difficulty}>{quiz.difficulty}</Badge>
      </div>

      <div className="flex gap-2 pt-1">
        {quiz.status !== 'published' && (
          <button onClick={() => onPublish?.(quiz._id)}
            className="flex-1 text-xs py-2 bg-emerald-500/15 text-emerald-400 border border-emerald-500/30 rounded-lg hover:bg-emerald-500/25 transition-all">
            ✓ Publish
          </button>
        )}
        <button onClick={() => onArchive?.(quiz._id)}
          className="flex-1 text-xs py-2 bg-amber-500/15 text-amber-400 border border-amber-500/30 rounded-lg hover:bg-amber-500/25 transition-all">
          📦 Archive
        </button>
        <button onClick={() => onDelete?.(quiz._id)}
          className="flex-1 text-xs py-2 bg-rose-500/15 text-rose-400 border border-rose-500/30 rounded-lg hover:bg-rose-500/25 transition-all">
          🗑 Delete
        </button>
      </div>
    </motion.div>
  );
}
