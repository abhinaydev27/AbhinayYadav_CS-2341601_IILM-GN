import { motion } from 'framer-motion';

export default function StreakDisplay({ streak = 0 }) {
  const flames = Math.min(Math.floor(streak / 3) + 1, 5);

  return (
    <motion.div
      className="glass-card p-4 flex items-center gap-4"
      whileHover={{ scale: 1.01 }}
    >
      <div className="relative">
        <motion.div
          animate={{ scale: [1, 1.1, 1] }}
          transition={{ repeat: Infinity, duration: 2 }}
          className="text-4xl"
        >
          🔥
        </motion.div>
      </div>
      <div>
        <div className="flex items-baseline gap-1">
          <span className="text-3xl font-bold text-orange-400">{streak}</span>
          <span className="text-gray-400 text-sm">day streak</span>
        </div>
        <div className="flex gap-0.5 mt-1">
          {Array.from({ length: 7 }).map((_, i) => (
            <div
              key={i}
              className={`w-3 h-3 rounded-full ${i < (streak % 7 || 7) ? 'bg-orange-400' : 'bg-white/10'}`}
            />
          ))}
        </div>
      </div>
      {streak >= 7 && (
        <div className="ml-auto text-xs bg-orange-400/20 text-orange-300 border border-orange-400/30 px-2 py-1 rounded-full font-medium">
          {'🔥'.repeat(flames)} Hot!
        </div>
      )}
    </motion.div>
  );
}
