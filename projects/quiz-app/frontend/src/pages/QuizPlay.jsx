import { useEffect, useState, useCallback, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '../contexts/AuthContext';
import { useToast } from '../contexts/ToastContext';
import { useTimer } from '../hooks/useTimer';
import { getQuizById } from '../services/quizService';
import { startAttempt, submitAttempt } from '../services/attemptService';
import QuizTimer from '../components/quiz/QuizTimer';
import QuizProgress from '../components/quiz/QuizProgress';
import QuestionDisplay from '../components/quiz/QuestionDisplay';
import OptionButton from '../components/quiz/OptionButton';

export default function QuizPlay() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const toast = useToast();

  const [quiz, setQuiz] = useState(null);
  const [questions, setQuestions] = useState([]);
  const [attemptId, setAttemptId] = useState(null);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState({});
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [fillBlankInput, setFillBlankInput] = useState('');
  const tabSwitchCount = useRef(0);

  const totalTime = quiz?.settings?.timeLimit || quiz?.timeLimit || 300;

  // Handle timer expiry — captured via ref to avoid stale closure
  const handleSubmitRef = useRef(null);
  const handleExpire = useCallback(() => {
    toast.info("Time's up! Submitting your quiz...");
    handleSubmitRef.current?.(true);
  }, [toast]);

  const { timeLeft, isRunning, percentage, formatted, start } = useTimer(totalTime, handleExpire);

  // Tab visibility detection
  useEffect(() => {
    const handleVisibility = () => {
      if (document.hidden) {
        tabSwitchCount.current++;
        if (tabSwitchCount.current <= 3) {
          toast.error(`⚠️ Tab switch detected! (${tabSwitchCount.current}/3)`);
        }
      }
    };
    document.addEventListener('visibilitychange', handleVisibility);
    return () => document.removeEventListener('visibilitychange', handleVisibility);
  }, []);

  // Load quiz and start attempt
  useEffect(() => {
    const init = async () => {
      setIsLoading(true);
      try {
        const quizData = await getQuizById(id);
        const q = quizData.quiz || quizData;
        setQuiz(q);

        const qs = q.questions || [];
        // Shuffle if configured
        setQuestions(q.settings?.shuffleQuestions ? [...qs].sort(() => Math.random() - 0.5) : qs);

        const attemptData = await startAttempt(id);
        setAttemptId(attemptData.attemptId || attemptData._id || attemptData.attempt?._id);
      } catch (err) {
        toast.error('Failed to start quiz. Please try again.');
        navigate(`/quiz/${id}`);
      } finally {
        setIsLoading(false);
        start();
      }
    };
    init();
  }, [id]);

  const currentQuestion = questions[currentIndex];

  const handleAnswer = (option, optionIndex) => {
    if (currentQuestion?.type === 'multi-correct') {
      // Toggle for multi-correct
      setAnswers(prev => {
        const current = prev[currentIndex] || [];
        const newVal = current.includes(optionIndex)
          ? current.filter(i => i !== optionIndex)
          : [...current, optionIndex];
        return { ...prev, [currentIndex]: newVal };
      });
    } else {
      setAnswers(prev => ({ ...prev, [currentIndex]: optionIndex }));
    }
  };

  const handleNext = () => {
    if (currentQuestion?.type === 'fill-blank' && fillBlankInput) {
      setAnswers(prev => ({ ...prev, [currentIndex]: fillBlankInput }));
      setFillBlankInput('');
    }
    if (currentIndex < questions.length - 1) {
      setCurrentIndex(i => i + 1);
    }
  };

  const handlePrev = () => {
    if (currentIndex > 0) setCurrentIndex(i => i - 1);
  };

  const handleSubmit = useCallback(async (fromTimer = false) => {
    if (isSubmitting) return;
    if (!fromTimer && !window.confirm('Are you sure you want to submit the quiz?')) return;
    setIsSubmitting(true);
    try {
      // Build answers array
      const formattedAnswers = questions.map((_, i) => ({
        questionIndex: i,
        answer: answers[i] ?? null,
      }));
      const result = await submitAttempt(attemptId, formattedAnswers);
      const resultId = result.attemptId || result._id || result.attempt?._id || attemptId;
      navigate(`/quiz/${id}/results?attemptId=${resultId}`);
    } catch {
      toast.error('Failed to submit. Please try again.');
      setIsSubmitting(false);
    }
  }, [answers, questions, attemptId, id, isSubmitting]);

  // Keep ref in sync so handleExpire always calls the latest version
  handleSubmitRef.current = handleSubmit;


    return (
      <div className="min-h-screen flex flex-col items-center justify-center gap-4">
        <div className="w-12 h-12 border-4 border-primary-500 border-t-transparent rounded-full animate-spin" />
        <p className="text-gray-400">Starting your quiz...</p>
      </div>
    );
  }

  if (!quiz || !questions.length) {
    return (
      <div className="min-h-screen flex items-center justify-center text-gray-400">
        No questions found for this quiz.
      </div>
    );
  }

  const getOptionState = (optionIndex) => {
    const selected = answers[currentIndex];
    if (Array.isArray(selected)) {
      return selected.includes(optionIndex) ? 'selected' : 'default';
    }
    return selected === optionIndex ? 'selected' : 'default';
  };

  return (
    <div className="min-h-screen pt-20 pb-8 px-4 bg-[#0F0F1A]">
      <div className="max-w-3xl mx-auto space-y-6">
        {/* Header with timer and progress */}
        <div className="glass-card p-4 flex items-center justify-between gap-4">
          <div className="flex-1">
            <p className="text-sm font-semibold text-gray-300 mb-1 truncate">{quiz.title}</p>
            <QuizProgress
              current={currentIndex + 1}
              total={questions.length}
              answers={answers}
            />
          </div>
          <div className="shrink-0">
            <QuizTimer
              timeLeft={timeLeft}
              totalTime={totalTime}
              formatted={formatted}
            />
          </div>
        </div>

        {/* Question + Options */}
        <div className="glass-card p-6">
          <AnimatePresence mode="wait">
            <div key={currentIndex}>
              <QuestionDisplay
                question={currentQuestion}
                questionNumber={currentIndex + 1}
                totalQuestions={questions.length}
              />

              {/* Options */}
              {currentQuestion?.type !== 'fill-blank' ? (
                <div className="grid grid-cols-1 gap-3 mt-6">
                  {(currentQuestion?.options || []).map((opt, i) => (
                    <OptionButton
                      key={i}
                      option={opt}
                      index={i}
                      state={getOptionState(i)}
                      onClick={() => handleAnswer(opt, i)}
                      disabled={isSubmitting}
                    />
                  ))}
                </div>
              ) : (
                <div className="mt-6">
                  <input
                    type="text"
                    value={fillBlankInput}
                    onChange={(e) => setFillBlankInput(e.target.value)}
                    placeholder="Type your answer here..."
                    className="input-field"
                    onKeyDown={(e) => e.key === 'Enter' && handleNext()}
                  />
                </div>
              )}
            </div>
          </AnimatePresence>
        </div>

        {/* Navigation */}
        <div className="flex items-center justify-between gap-4">
          <button
            onClick={handlePrev}
            disabled={currentIndex === 0}
            className="btn-secondary disabled:opacity-40 disabled:cursor-not-allowed"
          >
            ← Previous
          </button>

          <div className="text-sm text-gray-500">
            {Object.keys(answers).length}/{questions.length} answered
          </div>

          {currentIndex < questions.length - 1 ? (
            <button onClick={handleNext} className="btn-primary">
              Next →
            </button>
          ) : (
            <motion.button
              onClick={() => handleSubmit()}
              disabled={isSubmitting}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.97 }}
              className="btn-primary bg-gradient-to-r from-emerald-600 to-emerald-500 shadow-emerald-500/30 disabled:opacity-60"
            >
              {isSubmitting ? (
                <span className="flex items-center gap-2">
                  <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  Submitting...
                </span>
              ) : '✓ Submit Quiz'}
            </motion.button>
          )}
        </div>
      </div>
    </div>
  );
}
