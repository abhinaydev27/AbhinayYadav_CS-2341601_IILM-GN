import { useEffect, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useAuth } from '../contexts/AuthContext';
import { useToast } from '../contexts/ToastContext';
import { getQuizById, deleteQuiz, publishQuiz } from '../services/quizService';
import { getQuizLeaderboard } from '../services/leaderboardService';
import Badge from '../components/common/Badge';
import LeaderboardTable from '../components/leaderboard/LeaderboardTable';
import { formatTime, categoryEmoji, formatDate } from '../utils/formatters';
import { DIFFICULTY_COLORS } from '../utils/constants';

const pageVariants = {
  initial: { opacity: 0, y: 20 },
  animate: { opacity: 1, y: 0 },
  exit: { opacity: 0 },
};

export default function QuizDetail() {
  const { id } = useParams();
  const { user, isAuthenticated } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const [quiz, setQuiz] = useState(null);
  const [leaderboard, setLeaderboard] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isDeleting, setIsDeleting] = useState(false);

  useEffect(() => {
    const load = async () => {
      setIsLoading(true);
      try {
        const [quizData, lbData] = await Promise.allSettled([
          getQuizById(id),
          getQuizLeaderboard(id),
        ]);
        if (quizData.status === 'fulfilled') setQuiz(quizData.value.quiz || quizData.value);
        if (lbData.status === 'fulfilled') setLeaderboard(lbData.value.entries || lbData.value || []);
      } catch (err) {
        toast.error('Failed to load quiz.');
      } finally {
        setIsLoading(false);
      }
    };
    load();
  }, [id]);

  const handleDelete = async () => {
    if (!window.confirm('Are you sure you want to delete this quiz?')) return;
    setIsDeleting(true);
    try {
      await deleteQuiz(id);
      toast.success('Quiz deleted.');
      navigate('/browse');
    } catch {
      toast.error('Failed to delete quiz.');
    } finally {
      setIsDeleting(false);
    }
  };

  const handleShare = () => {
    const url = quiz?.shareToken
      ? `${window.location.origin}/quiz/share/${quiz.shareToken}`
      : window.location.href;
    navigator.clipboard.writeText(url);
    toast.success('Link copied to clipboard!');
  };

  if (isLoading) {
    return (
      <div className="min-h-screen pt-24 flex items-center justify-center">
        <div className="w-10 h-10 border-4 border-primary-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (!quiz) {
    return (
      <div className="min-h-screen pt-24 flex flex-col items-center justify-center text-center">
        <span className="text-6xl mb-4">😕</span>
        <h2 className="text-xl font-semibold text-gray-300 mb-2">Quiz not found</h2>
        <Link to="/browse" className="btn-primary mt-4">Browse Quizzes</Link>
      </div>
    );
  }

  const isCreator = user?._id === quiz.createdBy?._id || user?._id === quiz.createdBy;
  const isAdmin = user?.role === 'admin';

  return (
    <motion.div
      variants={pageVariants}
      initial="initial"
      animate="animate"
      exit="exit"
      className="min-h-screen pt-24 pb-12 px-4"
    >
      <div className="max-w-5xl mx-auto">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main content */}
          <div className="lg:col-span-2 space-y-6">
            {/* Quiz header card */}
            <div className="glass-card p-6">
              {/* Thumbnail / category banner */}
              <div className="w-full h-48 rounded-xl bg-gradient-to-br from-primary-600/30 to-accent-500/20 flex items-center justify-center mb-6 overflow-hidden">
                {quiz.thumbnail ? (
                  <img src={quiz.thumbnail} alt="" className="w-full h-full object-cover" />
                ) : (
                  <span className="text-8xl opacity-60">{categoryEmoji(quiz.category)}</span>
                )}
              </div>

              {/* Badges */}
              <div className="flex flex-wrap gap-2 mb-4">
                <Badge variant="primary">{quiz.category}</Badge>
                <Badge variant={quiz.difficulty}>{quiz.difficulty}</Badge>
                {quiz.status === 'published' && <Badge variant="success">Published</Badge>}
                {quiz.status === 'draft' && <Badge variant="warning">Draft</Badge>}
              </div>

              <h1 className="text-2xl md:text-3xl font-bold text-gray-100 mb-3">{quiz.title}</h1>
              <p className="text-gray-400 leading-relaxed mb-4">{quiz.description}</p>

              {/* Tags */}
              {quiz.tags?.length > 0 && (
                <div className="flex flex-wrap gap-2 mb-4">
                  {quiz.tags.map(tag => (
                    <span key={tag} className="text-xs bg-white/5 border border-white/10 text-gray-400 px-2.5 py-1 rounded-full">
                      #{tag}
                    </span>
                  ))}
                </div>
              )}

              {/* Stats row */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 py-4 border-y border-white/10 mb-4">
                {[
                  { icon: '❓', label: 'Questions', value: quiz.questionCount || quiz.questions?.length || 0 },
                  { icon: '⏱', label: 'Time Limit', value: formatTime(quiz.settings?.timeLimit || quiz.timeLimit || 0) },
                  { icon: '🎯', label: 'Attempts', value: quiz.attemptCount || 0 },
                  { icon: '📊', label: 'Avg Score', value: `${Math.round(quiz.avgScore || 0)}%` },
                ].map(item => (
                  <div key={item.label} className="text-center">
                    <p className="text-lg font-bold text-gray-200">{item.value}</p>
                    <p className="text-xs text-gray-500">{item.icon} {item.label}</p>
                  </div>
                ))}
              </div>

              {/* Creator */}
              {quiz.createdBy && (
                <div className="flex items-center gap-2 text-sm text-gray-500">
                  <div className="w-6 h-6 rounded-full bg-gradient-to-br from-primary-500 to-accent-500 flex items-center justify-center text-white text-xs font-bold">
                    {(quiz.createdBy.username || 'U')[0].toUpperCase()}
                  </div>
                  <span>by <span className="text-gray-300">{quiz.createdBy.username}</span></span>
                  <span>·</span>
                  <span>{formatDate(quiz.createdAt)}</span>
                </div>
              )}
            </div>

            {/* Creator actions */}
            {(isCreator || isAdmin) && (
              <div className="glass-card p-4 flex flex-wrap gap-3">
                <Link to={`/quiz/${id}/edit`} className="btn-secondary text-sm py-2 px-4">✏️ Edit</Link>
                <button
                  onClick={handleDelete}
                  disabled={isDeleting}
                  className="text-sm py-2 px-4 bg-rose-500/15 text-rose-400 border border-rose-500/30 rounded-xl hover:bg-rose-500/25 transition-all disabled:opacity-50"
                >
                  {isDeleting ? '...' : '🗑 Delete'}
                </button>
                {quiz.status !== 'published' && (
                  <button
                    onClick={async () => { await publishQuiz(id); toast.success('Quiz published!'); }}
                    className="text-sm py-2 px-4 bg-emerald-500/15 text-emerald-400 border border-emerald-500/30 rounded-xl hover:bg-emerald-500/25 transition-all"
                  >
                    ✓ Publish
                  </button>
                )}
              </div>
            )}
          </div>

          {/* Sidebar */}
          <div className="space-y-5">
            {/* Play / Share */}
            <div className="glass-card p-5 space-y-3">
              {isAuthenticated ? (
                <Link to={`/quiz/${id}/play`} className="btn-primary w-full block text-center text-base py-4">
                  🚀 Start Quiz
                </Link>
              ) : (
                <Link to="/login" className="btn-primary w-full block text-center text-base py-4">
                  🔑 Sign in to Play
                </Link>
              )}
              <button
                onClick={handleShare}
                className="btn-secondary w-full text-sm py-3"
              >
                🔗 Share Quiz
              </button>
            </div>

            {/* Quiz info */}
            <div className="glass-card p-5 space-y-3">
              <h3 className="text-sm font-semibold text-gray-300">Quiz Info</h3>
              {[
                { label: 'Passing Score', value: `${quiz.settings?.passingScore || quiz.passingScore || 60}%` },
                { label: 'Shuffle', value: quiz.settings?.shuffleQuestions ? '✓ Enabled' : '✗ Off' },
                { label: 'Instant Feedback', value: quiz.settings?.showInstantFeedback ? '✓ Enabled' : '✗ Off' },
                { label: 'Visibility', value: quiz.isPublic !== false ? '🌍 Public' : '🔒 Private' },
              ].map(info => (
                <div key={info.label} className="flex justify-between text-sm">
                  <span className="text-gray-500">{info.label}</span>
                  <span className="text-gray-300">{info.value}</span>
                </div>
              ))}
            </div>

            {/* Leaderboard preview */}
            {leaderboard.length > 0 && (
              <div className="glass-card p-5">
                <h3 className="text-sm font-semibold text-gray-300 mb-3">🏆 Top Players</h3>
                <LeaderboardTable entries={leaderboard.slice(0, 5)} />
              </div>
            )}
          </div>
        </div>
      </div>
    </motion.div>
  );
}
