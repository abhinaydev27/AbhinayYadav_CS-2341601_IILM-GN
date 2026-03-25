export default function RankBadge({ rank }) {
  if (rank === 1) return <span className="text-2xl w-8 text-center">🥇</span>;
  if (rank === 2) return <span className="text-2xl w-8 text-center">🥈</span>;
  if (rank === 3) return <span className="text-2xl w-8 text-center">🥉</span>;

  return (
    <div className="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center text-gray-400 font-bold text-sm">
      {rank}
    </div>
  );
}
