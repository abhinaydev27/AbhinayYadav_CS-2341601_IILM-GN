import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { useToast } from '../contexts/ToastContext';
import { api } from '../services/api';
import { getQuizzes } from '../services/quizService';
import { getPlatformStats } from '../services/analyticsService';
import UserTable from '../components/admin/UserTable';
import QuizModerationCard from '../components/admin/QuizModerationCard';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell
} from 'recharts';

const TABS = [
  { id: 'users', label: 'Users', icon: '👥' },
  { id: 'quizzes', label: 'Quizzes', icon: '📝' },
  { id: 'reports', label: 'Reports', icon: '📊' },
  { id: 'settings', label: 'Settings', icon: '⚙️' },
];

const CATEGORY_COLORS = ['#8B5CF6', '#06B6D4', '#10B981', '#F59E0B', '#F43F5E', '#6366F1'];

const pageVariants = {
  initial: { opacity: 0, y: 20 },
  animate: { opacity: 1, y: 0 },
  exit: { opacity: 0 },
};

export default function AdminPanel() {
  const toast = useToast();
  const [activeTab, setActiveTab] = useState('users');
  const [users, setUsers] = useState([]);
  const [quizzes, setQuizzes] = useState([]);
  const [platformStats, setPlatformStats] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      setIsLoading(true);
      try {
        const [usersRes, quizzesRes, statsRes] = await Promise.allSettled([
          api.get('/admin/users'),
          getQuizzes({ limit: 20 }),
          getPlatformStats(),
        ]);
        if (usersRes.status === 'fulfilled') setUsers(usersRes.value.users || usersRes.value || []);
        if (quizzesRes.status === 'fulfilled') setQuizzes(quizzesRes.value.quizzes || quizzesRes.value || []);
        if (statsRes.status === 'fulfilled') setPlatformStats(statsRes.value);
      } catch {}
      finally { setIsLoading(false); }
    };
    load();
  }, []);

  const handleRoleChange = async (userId, newRole) => {
    try {
      await api.patch(`/admin/users/${userId}/role`, { role: newRole });
      setUsers(prev => prev.map(u => u._id === userId ? { ...u, role: newRole } : u));
      toast.success('Role updated!');
    } catch { toast.error('Failed to update role.'); }
  };

  const handleToggleActive = async (userId) => {
    try {
      await api.patch(`/admin/users/${userId}/toggle-active`);
      setUsers(prev => prev.map(u => u._id === userId ? { ...u, isActive: !u.isActive } : u));
      toast.success('Status updated!');
    } catch { toast.error('Failed to update status.'); }
  };

  const handleQuizDelete = async (quizId) => {
    if (!window.confirm('Delete this quiz?')) return;
    try {
      await api.delete(`/quizzes/${quizId}`);
      setQuizzes(prev => prev.filter(q => q._id !== quizId));
      toast.success('Quiz deleted.');
    } catch { toast.error('Failed to delete.'); }
  };

  const handleQuizPublish = async (quizId) => {
    try {
      await api.patch(`/quizzes/${quizId}/publish`);
      setQuizzes(prev => prev.map(q => q._id === quizId ? { ...q, status: 'published' } : q));
      toast.success('Quiz published!');
    } catch { toast.error('Failed to publish.'); }
  };

  const handleQuizArchive = async (quizId) => {
    try {
      await api.patch(`/quizzes/${quizId}/archive`);
      setQuizzes(prev => prev.map(q => q._id === quizId ? { ...q, status: 'archived' } : q));
      toast.success('Quiz archived.');
    } catch { toast.error('Failed to archive.'); }
  };

  const demoStats = platformStats || {
    totalUsers: users.length || 0,
    totalQuizzes: quizzes.length || 0,
    totalAttempts: 0,
    categoryBreakdown: [
      { name: 'Science', value: 25 },
      { name: 'History', value: 18 },
      { name: 'Tech', value: 30 },
      { name: 'Sports', value: 12 },
      { name: 'Art', value: 15 },
    ],
    weeklyActivity: [
      { day: 'Mon', attempts: 120 },
      { day: 'Tue', attempts: 185 },
      { day: 'Wed', attempts: 210 },
      { day: 'Thu', attempts: 165 },
      { day: 'Fri', attempts: 240 },
      { day: 'Sat', attempts: 310 },
      { day: 'Sun', attempts: 280 },
    ],
  };

  return (
    <motion.div
      variants={pageVariants}
      initial="initial"
      animate="animate"
      exit="exit"
      className="min-h-screen pt-20 pb-12 px-4"
    >
      <div className="max-w-7xl mx-auto">
        <div className="flex items-center gap-3 mb-8">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-amber-500 to-orange-500 flex items-center justify-center text-white text-lg">
            ⚡
          </div>
          <div>
            <h1 className="text-2xl font-bold text-gray-100">Admin Panel</h1>
            <p className="text-gray-500 text-sm">Manage the QuizMaster platform</p>
          </div>
        </div>

        {/* Quick stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
          {[
            { icon: '👥', label: 'Total Users', value: demoStats.totalUsers },
            { icon: '📝', label: 'Total Quizzes', value: demoStats.totalQuizzes },
            { icon: '🎮', label: 'Total Attempts', value: demoStats.totalAttempts?.toLocaleString?.() || 0 },
            { icon: '🌍', label: 'Active Today', value: '—' },
          ].map(stat => (
            <div key={stat.label} className="glass-card p-4 text-center">
              <p className="text-2xl font-bold text-gray-100">{stat.value}</p>
              <p className="text-xs text-gray-500 mt-1">{stat.icon} {stat.label}</p>
            </div>
          ))}
        </div>

        {/* Tabs */}
        <div className="flex gap-2 mb-6 overflow-x-auto pb-1">
          {TABS.map(tab => (
            <button key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium whitespace-nowrap transition-all ${
                activeTab === tab.id ? 'bg-primary-500 text-white' : 'glass-card text-gray-400 hover:text-gray-200'
              }`}>
              {tab.icon} {tab.label}
            </button>
          ))}
        </div>

        {/* Tab content */}
        <AnimatedTabContent activeTab={activeTab}>
          {/* Users tab */}
          {activeTab === 'users' && (
            <UserTable
              users={users}
              onRoleChange={handleRoleChange}
              onToggleActive={handleToggleActive}
            />
          )}

          {/* Quizzes tab */}
          {activeTab === 'quizzes' && (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {quizzes.map(quiz => (
                <QuizModerationCard
                  key={quiz._id}
                  quiz={quiz}
                  onPublish={handleQuizPublish}
                  onArchive={handleQuizArchive}
                  onDelete={handleQuizDelete}
                />
              ))}
              {!quizzes.length && (
                <div className="col-span-3 text-center py-12 text-gray-500">No quizzes found.</div>
              )}
            </div>
          )}

          {/* Reports tab */}
          {activeTab === 'reports' && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Weekly activity chart */}
              <div className="glass-card p-5">
                <h3 className="text-sm font-semibold text-gray-300 mb-4">Weekly Attempts</h3>
                <ResponsiveContainer width="100%" height={220}>
                  <BarChart data={demoStats.weeklyActivity}>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                    <XAxis dataKey="day" tick={{ fill: '#6b7280', fontSize: 11 }} axisLine={false} tickLine={false} />
                    <YAxis tick={{ fill: '#6b7280', fontSize: 11 }} axisLine={false} tickLine={false} />
                    <Tooltip contentStyle={{ background: '#1a1a2e', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 12 }} />
                    <Bar dataKey="attempts" fill="#8B5CF6" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>

              {/* Category pie chart */}
              <div className="glass-card p-5">
                <h3 className="text-sm font-semibold text-gray-300 mb-4">Quiz Categories</h3>
                <div className="flex items-center gap-4">
                  <ResponsiveContainer width="60%" height={200}>
                    <PieChart>
                      <Pie data={demoStats.categoryBreakdown} cx="50%" cy="50%" innerRadius={50} outerRadius={80}
                        dataKey="value" paddingAngle={3}>
                        {demoStats.categoryBreakdown?.map((_, i) => (
                          <Cell key={i} fill={CATEGORY_COLORS[i % CATEGORY_COLORS.length]} />
                        ))}
                      </Pie>
                    </PieChart>
                  </ResponsiveContainer>
                  <div className="space-y-1.5">
                    {demoStats.categoryBreakdown?.map((item, i) => (
                      <div key={item.name} className="flex items-center gap-2 text-xs">
                        <div className="w-3 h-3 rounded-full" style={{ background: CATEGORY_COLORS[i % CATEGORY_COLORS.length] }} />
                        <span className="text-gray-400">{item.name}</span>
                        <span className="text-gray-600">{item.value}%</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Settings tab */}
          {activeTab === 'settings' && (
            <div className="glass-card p-6 max-w-lg">
              <h3 className="text-lg font-semibold text-gray-200 mb-4">Platform Settings</h3>
              <div className="space-y-4">
                {[
                  { label: 'Allow Public Registration', defaultChecked: true },
                  { label: 'Enable Google OAuth', defaultChecked: true },
                  { label: 'Moderation Required for Quizzes', defaultChecked: false },
                  { label: 'Maintenance Mode', defaultChecked: false },
                ].map(setting => (
                  <label key={setting.label} className="flex items-center justify-between py-3 border-b border-white/5 cursor-pointer">
                    <span className="text-sm text-gray-300">{setting.label}</span>
                    <input type="checkbox" defaultChecked={setting.defaultChecked}
                      className="w-4 h-4 accent-primary-500" />
                  </label>
                ))}
                <button className="btn-primary mt-4">Save Settings</button>
              </div>
            </div>
          )}
        </AnimatedTabContent>
      </div>
    </motion.div>
  );
}

// Animated tab wrapper
function AnimatedTabContent({ activeTab, children }) {
  return (
    <motion.div
      key={activeTab}
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25 }}
    >
      {children}
    </motion.div>
  );
}
