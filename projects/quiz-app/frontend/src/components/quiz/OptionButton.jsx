import { motion } from 'framer-motion';

const LABELS = ['A', 'B', 'C', 'D', 'E', 'F'];

export default function OptionButton({ option, index, selected, state, onClick, disabled }) {
  // state: 'default' | 'selected' | 'correct' | 'wrong'
  const getStyles = () => {
    switch (state) {
      case 'correct':
        return 'border-emerald-500 bg-emerald-500/15 text-emerald-300';
      case 'wrong':
        return 'border-rose-500 bg-rose-500/15 text-rose-300';
      case 'selected':
        return 'border-primary-500 bg-primary-500/15 text-gray-100';
      default:
        return 'border-white/15 bg-white/5 text-gray-300 hover:border-primary-400/50 hover:bg-primary-500/10';
    }
  };

  const getLabelStyles = () => {
    switch (state) {
      case 'correct': return 'bg-emerald-500 text-white';
      case 'wrong': return 'bg-rose-500 text-white';
      case 'selected': return 'bg-primary-500 text-white';
      default: return 'bg-white/10 text-gray-400';
    }
  };

  return (
    <motion.button
      whileHover={!disabled ? { scale: 1.01, y: -1 } : {}}
      whileTap={!disabled ? { scale: 0.98 } : {}}
      onClick={() => !disabled && onClick(option, index)}
      disabled={disabled}
      className={`w-full flex items-center gap-4 px-5 py-4 rounded-xl border-2 transition-all duration-200 text-left
        ${getStyles()} ${disabled ? 'cursor-not-allowed opacity-80' : 'cursor-pointer'}
      `}
    >
      {/* Letter label */}
      <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-sm shrink-0 transition-colors ${getLabelStyles()}`}>
        {LABELS[index] || index + 1}
      </div>
      {/* Option text */}
      <span className="font-medium text-sm leading-snug">
        {typeof option === 'string' ? option : option?.text}
      </span>
      {/* State icon */}
      {state === 'correct' && <span className="ml-auto text-emerald-400 text-lg">✓</span>}
      {state === 'wrong' && <span className="ml-auto text-rose-400 text-lg">✗</span>}
    </motion.button>
  );
}
