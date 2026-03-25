import { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useQuiz } from '../hooks/useQuiz';
import { useDebounce } from '../hooks/useDebounce';
import QuizGrid from '../components/quiz/QuizGrid';
import QuizFilters from '../components/quiz/QuizFilters';

const pageVariants = {
  initial: { opacity: 0, y: 20 },
  animate: { opacity: 1, y: 0 },
  exit: { opacity: 0 },
};

export default function QuizBrowser() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [search, setSearch] = useState('');
  const [filters, setFilters] = useState({
    category: searchParams.get('category') || '',
    difficulty: '',
    sort: '',
  });
  const [page, setPage] = useState(1);

  const { quizzes, isLoading, pagination, fetchQuizzes } = useQuiz();
  const debouncedSearch = useDebounce(search, 400);

  useEffect(() => {
    fetchQuizzes({
      search: debouncedSearch,
      category: filters.category,
      difficulty: filters.difficulty,
      sort: filters.sort,
      page,
      limit: 12,
    });
  }, [debouncedSearch, filters, page, fetchQuizzes]);

  const handleFiltersChange = (newFilters) => {
    setFilters(newFilters);
    setPage(1);
  };

  return (
    <motion.div
      variants={pageVariants}
      initial="initial"
      animate="animate"
      exit="exit"
      className="min-h-screen pt-24 pb-12 px-4"
    >
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-100 mb-2">Browse Quizzes</h1>
          <p className="text-gray-500">Discover quizzes across every topic and difficulty.</p>
        </div>

        {/* Search + Filters */}
        <div className="glass-card p-4 mb-6 space-y-4">
          {/* Search bar */}
          <div className="relative">
            <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500">🔍</span>
            <input
              type="text"
              value={search}
              onChange={(e) => { setSearch(e.target.value); setPage(1); }}
              placeholder="Search quizzes by title, category, or topic..."
              className="input-field pl-11"
            />
            {search && (
              <button
                onClick={() => setSearch('')}
                className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-300 text-sm"
              >
                ✕
              </button>
            )}
          </div>

          {/* Filters */}
          <QuizFilters filters={filters} onChange={handleFiltersChange} />
        </div>

        {/* Results count */}
        {!isLoading && (
          <p className="text-gray-500 text-sm mb-4">
            {pagination.total > 0 ? (
              <>Showing <span className="text-gray-300 font-medium">{quizzes.length}</span> of <span className="text-gray-300 font-medium">{pagination.total}</span> quizzes</>
            ) : 'No quizzes match your search'}
          </p>
        )}

        {/* Quiz grid */}
        <QuizGrid quizzes={quizzes} isLoading={isLoading} />

        {/* Pagination */}
        {pagination.pages > 1 && (
          <div className="flex items-center justify-center gap-2 mt-10">
            <button
              disabled={page <= 1}
              onClick={() => setPage(p => p - 1)}
              className="px-4 py-2 rounded-xl glass-card text-gray-300 hover:bg-white/10 disabled:opacity-40 disabled:cursor-not-allowed transition-all"
            >
              ← Prev
            </button>

            {Array.from({ length: Math.min(pagination.pages, 7) }).map((_, i) => {
              const p = i + 1;
              return (
                <button
                  key={p}
                  onClick={() => setPage(p)}
                  className={`w-10 h-10 rounded-xl text-sm font-medium transition-all ${
                    page === p ? 'bg-primary-500 text-white' : 'glass-card text-gray-400 hover:bg-white/10'
                  }`}
                >
                  {p}
                </button>
              );
            })}

            <button
              disabled={page >= pagination.pages}
              onClick={() => setPage(p => p + 1)}
              className="px-4 py-2 rounded-xl glass-card text-gray-300 hover:bg-white/10 disabled:opacity-40 disabled:cursor-not-allowed transition-all"
            >
              Next →
            </button>
          </div>
        )}
      </div>
    </motion.div>
  );
}
