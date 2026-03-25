import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';

export default function NotFound() {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="min-h-screen flex flex-col items-center justify-center text-center px-4 pt-20"
    >
      <motion.div
        animate={{ y: [0, -20, 0], rotate: [0, 5, -5, 0] }}
        transition={{ repeat: Infinity, duration: 3, ease: 'easeInOut' }}
        className="text-9xl mb-6"
      >
        🤔
      </motion.div>

      <h1 className="text-8xl font-black bg-gradient-to-r from-primary-400 to-accent-400 bg-clip-text text-transparent mb-4">
        404
      </h1>

      <h2 className="text-2xl font-bold text-gray-200 mb-3">Oops! Quiz not found.</h2>
      <p className="text-gray-500 max-w-md mb-8">
        Looks like this page took a wrong turn somewhere. Maybe it's studying for a quiz in another dimension? 🌌
      </p>

      <div className="flex gap-4">
        <Link to="/" className="btn-primary">
          🏠 Go Home
        </Link>
        <Link to="/browse" className="btn-secondary">
          🔍 Browse Quizzes
        </Link>
      </div>

      <p className="text-gray-600 text-xs mt-12">
        Error 404 — Page Not Found
      </p>
    </motion.div>
  );
}
