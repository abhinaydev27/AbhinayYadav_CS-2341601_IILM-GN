import { motion } from 'framer-motion';

export default function ProgressBar({ value = 0, max = 100, color = 'primary', showLabel = false, height = 'h-2', className = '' }) {
  const percentage = Math.min((value / max) * 100, 100);

  const colors = {
    primary: 'from-primary-600 to-primary-400',
    accent: 'from-accent-500 to-accent-400',
    success: 'from-emerald-600 to-emerald-400',
    warning: 'from-amber-600 to-amber-400',
    danger: 'from-rose-600 to-rose-400',
  };

  return (
    <div className={`w-full ${className}`}>
      <div className={`w-full ${height} bg-white/10 rounded-full overflow-hidden`}>
        <motion.div
          className={`h-full rounded-full bg-gradient-to-r ${colors[color] || colors.primary}`}
          initial={{ width: 0 }}
          animate={{ width: `${percentage}%` }}
          transition={{ duration: 0.8, ease: 'easeOut' }}
        />
      </div>
      {showLabel && (
        <p className="text-right text-xs text-gray-400 mt-1">{Math.round(percentage)}%</p>
      )}
    </div>
  );
}
