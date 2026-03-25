import { motion } from 'framer-motion';

export default function QuizProgress({ current, total, answers = {} }) {
  return (
    <div className="space-y-3">
      {/* Question dots */}
      <div className="flex flex-wrap gap-1.5">
        {Array.from({ length: total }).map((_, i) => {
          const answered = answers[i] !== undefined;
          const isCurrent = i === current - 1;

          return (
            <motion.div
              key={i}
              animate={isCurrent ? { scale: [1, 1.2, 1] } : {}}
              transition={{ repeat: isCurrent ? Infinity : 0, duration: 1.5 }}
              className={`w-2.5 h-2.5 rounded-full transition-all ${
                isCurrent
                  ? 'bg-primary-400 ring-2 ring-primary-400/50 ring-offset-1 ring-offset-transparent scale-125'
                  : answered
                  ? 'bg-primary-600'
                  : 'bg-white/15'
              }`}
            />
          );
        })}
      </div>

      {/* Progress bar */}
      <div className="relative h-1.5 bg-white/10 rounded-full overflow-hidden">
        <motion.div
          className="absolute left-0 top-0 h-full bg-gradient-to-r from-primary-600 to-accent-500 rounded-full"
          animate={{ width: `${((current - 1) / total) * 100}%` }}
          transition={{ duration: 0.4 }}
        />
      </div>

      <p className="text-xs text-gray-500 text-right">
        Question <span className="text-gray-300 font-medium">{current}</span> of <span className="text-gray-300 font-medium">{total}</span>
      </p>
    </div>
  );
}
