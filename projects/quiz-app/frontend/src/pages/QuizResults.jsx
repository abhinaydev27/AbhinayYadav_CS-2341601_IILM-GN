import { useEffect, useState } from 'react';
import { useParams, useSearchParams, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useToast } from '../contexts/ToastContext';
import { getAttempt } from '../services/attemptService';
import { formatTime, formatDate } from '../utils/formatters';
import Badge from '../components/common/Badge';

const pageVariants = {
  initial: { opacity: 0, scale: 0.95 },
  animate: { opacity: 1, scale: 1 },
  exit: { opacity: 0 },
};

// Circular score indicator using SVG
function ScoreCircle({ percentage }) {
  const RADIUS = 70;
  const CIRCUMFERENCE = 2 * Math.PI * RADIUS;
  const offset = CIRCUMFERENCE - (Math.min(percentage, 100) / 100) * CIRCUMFERENCE;

  const color = percentage >= 80 ? '#10B981' : percentage >= 60 ? '#F59E0B' : '#F43F5E';

  return (
    <div className="relative flex items-center justify-center">
      <svg width="180" height="180" className="-rotate-90">
        <circle cx="90" cy="90" r={RADIUS} fill="none" stroke="rgba(255,255,255,0.08)" strokeWidth="12" />
        <circle
          cx="90" cy="90" r={RADIUS}
          fill="none"
          stroke={color}
          strokeWidth="12"
          strokeLinecap="round"
          strokeDasharray={CIRCUMFERENCE}
          strokeDashoffset={offset}
          style={{ transition: 'stroke-dashoffset 1.5s ease-out' }}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="text-5xl font-black" style={{ color }}>
          {Math.round(percentage)}%
        </span>
        <span className="text-gray-500 text-sm">Score</span>
      </div>
    </div>
  );
}

export default function QuizResults() {
  const { id } = useParams();
  const [searchParams] = useSearchParams();
  const toast = useToast();
  const [attempt, setAttempt] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [expandedQ, setExpandedQ] = useState(null);

  const attemptId = searchParams.get('attemptId');

  useEffect(() => {
    const load = async () => {
      if (!attemptId) { setIsLoading(false); return; }
      try {
        const data = await getAttempt(attemptId);
        setAttempt(data.attempt || data);
      } catch {
        toast.error('Could not load results.');
      } finally {
        setIsLoading(false);
      }
    };
    load();
  }, [attemptId]);

  const handleShare = () => {
    const text = `I scored ${Math.round(attempt?.percentage || 0)}% on "${attempt?.quiz?.title || 'a quiz'}" at QuizMaster! 🧠`;
    if (navigator.share) {
      navigator.share({ title: 'QuizMaster Score', text });
    } else {
      navigator.clipboard.writeText(text);
      toast.success('Score text copied!');
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="w-10 h-10 border-4 border-primary-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  // Fallback display when no attempt data
  if (!attempt) {
    return (
      <div className="min-h-screen pt-24 flex flex-col items-center justify-center text-center px-4">
        <span className="text-6xl mb-4">🎉</span>
        <h1 className="text-3xl font-bold text-gray-100 mb-2">Quiz Submitted!</h1>
        <p className="text-gray-500 mb-8">Your answers have been recorded.</p>
        <div className="flex gap-4">
          <Link to="/browse" className="btn-primary">Browse More Quizzes</Link>
          <Link to="/dashboard" className="btn-secondary">Go to Dashboard</Link>
        </div>
      </div>
    );
  }

  const { percentage = 0, correctCount = 0, wrongCount = 0, skippedCount = 0,
    timeTaken = 0, quiz, questionResults = [] } = attempt;
  const passed = percentage >= (quiz?.settings?.passingScore || quiz?.passingScore || 60);

  return (
    <motion.div
      variants={pageVariants}
      initial="initial"
      animate="animate"
      exit="exit"
      className="min-h-screen pt-24 pb-12 px-4"
    >
      <div className="max-w-3xl mx-auto space-y-6">
        {/* Score card */}
        <motion.div
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ delay: 0.2, type: 'spring', stiffness: 200 }}
          className="glass-card p-8 text-center"
        >
          <h1 className="text-2xl font-bold text-gray-100 mb-2">{quiz?.title || 'Quiz Complete!'}</h1>

          <ScoreCircle percentage={percentage} />

          <div className="mt-4">
            <Badge variant={passed ? 'success' : 'error'} size="md" className="text-base px-4 py-2">
              {passed ? '🎉 Passed!' : '😔 Failed'}
            </Badge>
          </div>

          {/* Stats row */}
          <div className="grid grid-cols-4 gap-4 mt-6 pt-5 border-t border-white/10">
            {[
              { icon: '✅', value: correctCount, label: 'Correct' },
              { icon: '❌', value: wrongCount, label: 'Wrong' },
              { icon: '⏭️', value: skippedCount, label: 'Skipped' },
              { icon: '⏱', value: formatTime(timeTaken), label: 'Time' },
            ].map(s => (
              <div key={s.label} className="text-center">
                <p className="text-xl font-bold text-gray-200">{s.value}</p>
                <p className="text-xs text-gray-500">{s.icon} {s.label}</p>
              </div>
            ))}
          </div>
        </motion.div>

        {/* Action buttons */}
        <div className="flex flex-wrap gap-3 justify-center">
          <Link to={`/quiz/${id}/play`} className="btn-primary">🔄 Play Again</Link>
          <button onClick={handleShare} className="btn-secondary">📤 Share Score</button>
          <Link to="/browse" className="btn-secondary">🔍 More Quizzes</Link>
        </div>

        {/* Per-question review */}
        {questionResults.length > 0 && (
          <div className="space-y-3">
            <h2 className="text-lg font-semibold text-gray-200">📝 Question Review</h2>
            {questionResults.map((qr, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.07 }}
                className="glass-card overflow-hidden"
              >
                <button
                  className="w-full flex items-center gap-3 p-4 text-left"
                  onClick={() => setExpandedQ(expandedQ === i ? null : i)}
                >
                  <span className={`text-lg ${qr.isCorrect ? 'text-emerald-400' : qr.skipped ? 'text-gray-500' : 'text-rose-400'}`}>
                    {qr.isCorrect ? '✅' : qr.skipped ? '⏭️' : '❌'}
                  </span>
                  <span className="text-sm text-gray-300 flex-1">
                    Q{i + 1}. {qr.question?.text || qr.questionText}
                  </span>
                  <span className="text-xs text-primary-400 font-medium">{qr.points || 0} pts</span>
                  <span className="text-gray-600 text-xs">{expandedQ === i ? '▲' : '▼'}</span>
                </button>

                {expandedQ === i && (
                  <motion.div
                    initial={{ height: 0 }}
                    animate={{ height: 'auto' }}
                    className="px-4 pb-4 border-t border-white/5 space-y-2"
                  >
                    {qr.question?.options?.map((opt, j) => (
                      <div key={j} className={`flex items-center gap-2 text-sm px-3 py-2 rounded-lg ${
                        qr.question.correctAnswer === j ? 'bg-emerald-500/15 text-emerald-300' :
                        qr.selectedAnswer === j ? 'bg-rose-500/15 text-rose-300' : 'text-gray-500'
                      }`}>
                        <span>{qr.question.correctAnswer === j ? '✓' : qr.selectedAnswer === j ? '✗' : '○'}</span>
                        {typeof opt === 'string' ? opt : opt?.text}
                      </div>
                    ))}
                    {qr.question?.explanation && (
                      <div className="mt-3 p-3 bg-primary-500/10 border border-primary-500/20 rounded-xl text-xs text-gray-400">
                        💡 <span className="text-gray-300 font-medium">Explanation:</span> {qr.question.explanation}
                      </div>
                    )}
                  </motion.div>
                )}
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </motion.div>
  );
}
