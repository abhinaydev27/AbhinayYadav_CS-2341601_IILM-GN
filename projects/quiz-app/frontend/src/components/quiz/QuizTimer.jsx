import { motion } from 'framer-motion';

const RADIUS = 40;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;

export default function QuizTimer({ timeLeft, totalTime, formatted }) {
  const percentage = totalTime > 0 ? (timeLeft / totalTime) * 100 : 0;
  const offset = CIRCUMFERENCE - (percentage / 100) * CIRCUMFERENCE;

  // Color transitions based on remaining time
  const getColor = () => {
    if (percentage > 60) return '#10B981'; // green
    if (percentage > 30) return '#F59E0B'; // amber
    return '#F43F5E'; // red
  };

  const strokeColor = getColor();
  const isWarning = percentage <= 30;

  return (
    <motion.div
      className={`relative flex items-center justify-center ${isWarning ? 'animate-pulse' : ''}`}
      animate={isWarning ? { scale: [1, 1.05, 1] } : {}}
      transition={{ repeat: Infinity, duration: 1 }}
    >
      <svg width="100" height="100" className="-rotate-90">
        {/* Background ring */}
        <circle
          cx="50" cy="50" r={RADIUS}
          fill="none"
          stroke="rgba(255,255,255,0.08)"
          strokeWidth="8"
        />
        {/* Countdown ring */}
        <circle
          cx="50" cy="50" r={RADIUS}
          fill="none"
          stroke={strokeColor}
          strokeWidth="8"
          strokeLinecap="round"
          strokeDasharray={CIRCUMFERENCE}
          strokeDashoffset={offset}
          style={{ transition: 'stroke-dashoffset 1s linear, stroke 0.5s ease' }}
        />
      </svg>
      {/* Center time text */}
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className={`text-xl font-bold tabular-nums ${isWarning ? 'text-rose-400' : 'text-gray-100'}`}>
          {formatted}
        </span>
        <span className="text-[10px] text-gray-500">left</span>
      </div>
    </motion.div>
  );
}
