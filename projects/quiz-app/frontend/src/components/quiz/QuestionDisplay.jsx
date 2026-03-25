import { motion } from 'framer-motion';
import Badge from '../common/Badge';

export default function QuestionDisplay({ question, questionNumber, totalQuestions }) {
  if (!question) return null;

  const typeLabels = {
    mcq: '🎯 MCQ',
    'multi-correct': '☑️ Multi-Select',
    'true-false': '✅ True/False',
    'fill-blank': '✏️ Fill Blank',
  };

  return (
    <motion.div
      key={questionNumber}
      initial={{ opacity: 0, x: 30 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -30 }}
      transition={{ duration: 0.3 }}
    >
      {/* Question meta */}
      <div className="flex items-center gap-3 mb-4">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-full bg-primary-500/20 border border-primary-500/40 flex items-center justify-center text-primary-300 font-bold text-sm">
            {questionNumber}
          </div>
          <span className="text-gray-500 text-sm">of {totalQuestions}</span>
        </div>
        <Badge variant="default" size="xs">{typeLabels[question.type] || '❓ Question'}</Badge>
        {question.points && (
          <Badge variant="accent" size="xs">⭐ {question.points} pts</Badge>
        )}
      </div>

      {/* Question text */}
      <h2 className="text-xl md:text-2xl font-semibold text-gray-100 leading-relaxed mb-6">
        {question.text || question.questionText}
      </h2>

      {/* Optional image */}
      {question.image && (
        <div className="mb-6 rounded-xl overflow-hidden border border-white/10">
          <img src={question.image} alt="Question visual" className="w-full max-h-64 object-contain bg-white/5" />
        </div>
      )}

      {/* Fill-blank instruction */}
      {question.type === 'fill-blank' && (
        <p className="text-sm text-gray-500 mb-4 italic">Type your answer in the field below.</p>
      )}
    </motion.div>
  );
}
