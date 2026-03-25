import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

// Sample data for when API is unavailable
const SAMPLE_DATA = [
  { date: 'Mon', accuracy: 65 },
  { date: 'Tue', accuracy: 72 },
  { date: 'Wed', accuracy: 68 },
  { date: 'Thu', accuracy: 85 },
  { date: 'Fri', accuracy: 78 },
  { date: 'Sat', accuracy: 92 },
  { date: 'Sun', accuracy: 88 },
];

const CustomTooltip = ({ active, payload, label }) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-[#1a1a2e] border border-white/10 rounded-xl px-4 py-3 shadow-xl">
        <p className="text-gray-400 text-xs mb-1">{label}</p>
        <p className="text-primary-300 font-bold">{payload[0].value}% accuracy</p>
      </div>
    );
  }
  return null;
};

export default function AccuracyChart({ data }) {
  const chartData = data?.length ? data : SAMPLE_DATA;

  return (
    <div className="glass-card p-5">
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-sm font-semibold text-gray-300">Accuracy Over Time</h3>
        <span className="text-xs text-gray-500">Last 7 days</span>
      </div>
      <ResponsiveContainer width="100%" height={180}>
        <AreaChart data={chartData} margin={{ top: 5, right: 5, left: -20, bottom: 0 }}>
          <defs>
            <linearGradient id="accuracyGradient" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#8B5CF6" stopOpacity={0.4} />
              <stop offset="100%" stopColor="#8B5CF6" stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
          <XAxis dataKey="date" tick={{ fill: '#6b7280', fontSize: 11 }} axisLine={false} tickLine={false} />
          <YAxis domain={[0, 100]} tick={{ fill: '#6b7280', fontSize: 11 }} axisLine={false} tickLine={false} />
          <Tooltip content={<CustomTooltip />} />
          <Area
            type="monotone"
            dataKey="accuracy"
            stroke="#8B5CF6"
            strokeWidth={2.5}
            fill="url(#accuracyGradient)"
            dot={{ fill: '#8B5CF6', strokeWidth: 0, r: 4 }}
            activeDot={{ r: 6, fill: '#a78bfa' }}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}
