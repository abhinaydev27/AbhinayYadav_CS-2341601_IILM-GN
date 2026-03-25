import { motion } from 'framer-motion';
import { useEffect, useState } from 'react';

function useCountUp(target, duration = 1500) {
  const [count, setCount] = useState(0);
  useEffect(() => {
    const start = Date.now();
    const step = () => {
      const elapsed = Date.now() - start;
      const progress = Math.min(elapsed / duration, 1);
      // Ease out
      const eased = 1 - Math.pow(1 - progress, 3);
      setCount(Math.round(eased * target));
      if (progress < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }, [target, duration]);
  return count;
}

export default function StatsCard({ icon, label, value, trend, trendLabel, color = 'primary' }) {
  const numericValue = typeof value === 'number' ? value : parseFloat(value) || 0;
  const animated = useCountUp(numericValue);

  const colorMap = {
    primary: 'from-primary-600 to-primary-400',
    accent: 'from-accent-500 to-accent-400',
    success: 'from-emerald-600 to-emerald-400',
    warning: 'from-amber-600 to-amber-400',
    error: 'from-rose-600 to-rose-400',
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ y: -2 }}
      className="glass-card p-5"
    >
      <div className="flex items-start justify-between mb-4">
        <div className={`w-11 h-11 rounded-xl bg-gradient-to-br ${colorMap[color]} flex items-center justify-center text-xl shadow-lg`}>
          {icon}
        </div>
        {trend !== undefined && (
          <span className={`text-xs font-medium px-2 py-1 rounded-lg ${
            trend >= 0 ? 'text-emerald-400 bg-emerald-400/10' : 'text-rose-400 bg-rose-400/10'
          }`}>
            {trend >= 0 ? '↑' : '↓'} {Math.abs(trend)}%
          </span>
        )}
      </div>
      <div className="space-y-1">
        <div className="flex items-baseline gap-1">
          <span className="text-3xl font-bold text-gray-100 tabular-nums">{animated}</span>
          {typeof value === 'string' && value.includes('%') && (
            <span className="text-xl font-bold text-gray-100">%</span>
          )}
        </div>
        <p className="text-sm text-gray-500">{label}</p>
        {trendLabel && (
          <p className="text-xs text-gray-600">{trendLabel}</p>
        )}
      </div>
    </motion.div>
  );
}
