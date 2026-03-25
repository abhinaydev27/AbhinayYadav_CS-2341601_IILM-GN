export const formatTime = (seconds) => {
  if (!seconds) return '0m 0s';
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${m}m ${s}s`;
};

export const formatDate = (date) =>
  new Date(date).toLocaleDateString('en-IN', {
    day: 'numeric', month: 'short', year: 'numeric'
  });

export const formatScore = (score, max) => `${score}/${max}`;

export const formatPercentage = (value) => `${Math.round(value)}%`;

export const difficultyColor = (d) =>
  ({ easy: 'text-emerald-400', medium: 'text-amber-400', hard: 'text-orange-400', expert: 'text-rose-400' }[d] || 'text-gray-400');

export const categoryEmoji = (cat) =>
  ({ Science: '🔬', History: '📜', Geography: '🌍', Technology: '💻', Sports: '⚽', Entertainment: '🎬', Math: '📐', Language: '📝', Art: '🎨', 'General Knowledge': '🧠' }[cat] || '📚');

export const truncate = (str, n = 60) => str?.length > n ? str.slice(0, n) + '...' : str;

export const pluralize = (count, word) => `${count} ${word}${count !== 1 ? 's' : ''}`;

export const getInitials = (name = '') =>
  name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);
