import { motion } from 'framer-motion';
import QuizCard from './QuizCard';
import { QuizCardSkeleton } from '../common/LoadingSkeleton';

const container = {
  hidden: {},
  show: { transition: { staggerChildren: 0.08 } }
};
const item = {
  hidden: { opacity: 0, y: 20 },
  show: { opacity: 1, y: 0, transition: { duration: 0.4 } }
};

export default function QuizGrid({ quizzes = [], isLoading = false, onBookmarkChange }) {
  if (isLoading) {
    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
        {Array.from({ length: 8 }).map((_, i) => (
          <QuizCardSkeleton key={i} />
        ))}
      </div>
    );
  }

  if (!quizzes.length) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-center">
        <span className="text-6xl mb-4">🔍</span>
        <h3 className="text-xl font-semibold text-gray-300 mb-2">No quizzes found</h3>
        <p className="text-gray-500 text-sm">Try adjusting your filters or search terms.</p>
      </div>
    );
  }

  return (
    <motion.div
      variants={container}
      initial="hidden"
      animate="show"
      className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5"
    >
      {quizzes.map(quiz => (
        <motion.div key={quiz._id} variants={item}>
          <QuizCard quiz={quiz} onBookmarkChange={onBookmarkChange} />
        </motion.div>
      ))}
    </motion.div>
  );
}
