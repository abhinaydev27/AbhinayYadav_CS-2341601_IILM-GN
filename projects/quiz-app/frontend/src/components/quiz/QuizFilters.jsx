import { CATEGORIES, DIFFICULTIES } from '../../utils/constants';
import { categoryEmoji } from '../../utils/formatters';

export default function QuizFilters({ filters, onChange }) {
  const handleChange = (key, value) => {
    onChange({ ...filters, [key]: value });
  };

  return (
    <div className="flex flex-wrap items-center gap-3">
      {/* Category filter */}
      <select
        value={filters.category || ''}
        onChange={(e) => handleChange('category', e.target.value)}
        className="bg-white/5 border border-white/20 text-gray-300 text-sm rounded-xl px-4 py-2.5 focus:outline-none focus:border-primary-500 cursor-pointer"
      >
        <option value="">All Categories</option>
        {CATEGORIES.map(cat => (
          <option key={cat} value={cat}>{categoryEmoji(cat)} {cat}</option>
        ))}
      </select>

      {/* Difficulty filter */}
      <select
        value={filters.difficulty || ''}
        onChange={(e) => handleChange('difficulty', e.target.value)}
        className="bg-white/5 border border-white/20 text-gray-300 text-sm rounded-xl px-4 py-2.5 focus:outline-none focus:border-primary-500 cursor-pointer"
      >
        <option value="">All Difficulties</option>
        {DIFFICULTIES.map(d => (
          <option key={d} value={d}>{d.charAt(0).toUpperCase() + d.slice(1)}</option>
        ))}
      </select>

      {/* Sort by */}
      <select
        value={filters.sort || ''}
        onChange={(e) => handleChange('sort', e.target.value)}
        className="bg-white/5 border border-white/20 text-gray-300 text-sm rounded-xl px-4 py-2.5 focus:outline-none focus:border-primary-500 cursor-pointer"
      >
        <option value="">Sort By: Latest</option>
        <option value="popular">Most Popular</option>
        <option value="rating">Top Rated</option>
        <option value="attempts">Most Played</option>
      </select>

      {/* Clear filters */}
      {(filters.category || filters.difficulty || filters.sort) && (
        <button
          onClick={() => onChange({ category: '', difficulty: '', sort: '' })}
          className="text-sm text-rose-400 hover:text-rose-300 px-3 py-2 rounded-xl hover:bg-rose-400/10 transition-all"
        >
          ✕ Clear
        </button>
      )}
    </div>
  );
}
