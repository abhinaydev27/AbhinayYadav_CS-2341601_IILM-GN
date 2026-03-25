import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, useInView } from 'framer-motion';
import { CATEGORIES } from '../utils/constants';
import { categoryEmoji } from '../utils/formatters';

// Animated number counter
function AnimatedNumber({ target, suffix = '' }) {
  const [count, setCount] = useState(0);
  const ref = useRef(null);
  const inView = useInView(ref, { once: true });

  useEffect(() => {
    if (!inView) return;
    const duration = 2000;
    const start = Date.now();
    const step = () => {
      const progress = Math.min((Date.now() - start) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      setCount(Math.round(eased * target));
      if (progress < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }, [inView, target]);

  return <span ref={ref}>{count.toLocaleString()}{suffix}</span>;
}

const features = [
  { icon: '⏱', title: 'Timed Challenges', desc: 'Race against the clock with configurable countdowns for every quiz.' },
  { icon: '🏆', title: 'Live Leaderboard', desc: 'Compete globally or with friends on weekly and all-time leaderboards.' },
  { icon: '📊', title: 'Deep Analytics', desc: 'Track your accuracy, speed, and performance across every category.' },
  { icon: '🎯', title: 'Smart Quizzes', desc: 'Multiple question types: MCQ, multi-select, true/false, and fill-in-the-blank.' },
  { icon: '🔥', title: 'Streak System', desc: 'Build daily streaks and unlock badges as you play consistently.' },
  { icon: '✏️', title: 'Create & Share', desc: 'Build your own quizzes and share them with a unique shareable link.' },
];

const stats = [
  { value: 10000, suffix: '+', label: 'Quizzes' },
  { value: 50000, suffix: '+', label: 'Players' },
  { value: 1000000, suffix: '+', label: 'Attempts' },
  { value: 95, suffix: '%', label: 'Satisfaction' },
];

const containerVariants = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.12 } },
};
const itemVariants = {
  hidden: { opacity: 0, y: 30 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.5 } },
};

export default function Home() {
  return (
    <div className="min-h-screen overflow-x-hidden">
      {/* Hero Section */}
      <section className="relative min-h-screen flex items-center justify-center pt-16 px-4 overflow-hidden">
        {/* Background gradients */}
        <div className="absolute inset-0 bg-[#0F0F1A]" />
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[600px] bg-primary-600/10 rounded-full blur-3xl" />
        <div className="absolute bottom-0 right-0 w-96 h-96 bg-accent-500/10 rounded-full blur-3xl" />

        {/* Floating quiz cards decoration */}
        <div className="absolute left-4 top-32 hidden xl:block">
          <motion.div
            animate={{ y: [0, -15, 0], rotate: [-2, 2, -2] }}
            transition={{ repeat: Infinity, duration: 5, ease: 'easeInOut' }}
            className="glass-card p-4 w-48 text-xs text-gray-400"
          >
            <div className="flex items-center gap-2 mb-2">
              <span className="text-lg">🔬</span>
              <span className="text-gray-300 font-medium">Science Quiz</span>
            </div>
            <div className="w-full h-1 bg-white/10 rounded-full">
              <div className="h-full w-3/4 bg-gradient-to-r from-primary-600 to-accent-500 rounded-full" />
            </div>
            <p className="mt-1 text-right">75%</p>
          </motion.div>
        </div>
        <div className="absolute right-4 top-40 hidden xl:block">
          <motion.div
            animate={{ y: [0, 15, 0], rotate: [2, -2, 2] }}
            transition={{ repeat: Infinity, duration: 6, ease: 'easeInOut', delay: 1 }}
            className="glass-card p-4 w-44 text-xs text-gray-400"
          >
            <p className="text-gray-300 font-medium mb-1">🏆 New Best!</p>
            <p className="text-2xl font-bold text-primary-300">92%</p>
            <p>History Quiz</p>
          </motion.div>
        </div>

        {/* Hero content */}
        <div className="relative text-center max-w-4xl mx-auto">
          <motion.div
            initial={{ opacity: 0, scale: 0.5 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5 }}
            className="text-7xl mb-6 inline-block"
          >
            🧠
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2, duration: 0.6 }}
            className="text-5xl md:text-7xl font-black text-white mb-6 leading-tight"
          >
            Master Any Topic,{' '}
            <span className="bg-gradient-to-r from-primary-400 via-primary-300 to-accent-400 bg-clip-text text-transparent block mt-1">
              One Quiz at a Time
            </span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4, duration: 0.5 }}
            className="text-lg md:text-xl text-gray-400 mb-10 max-w-2xl mx-auto leading-relaxed"
          >
            Join thousands of curious minds. Create, share, and compete on quizzes across every topic imaginable.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.6, duration: 0.5 }}
            className="flex flex-col sm:flex-row items-center justify-center gap-4"
          >
            <Link to="/register" className="btn-primary text-base px-8 py-4 animate-glow">
              🚀 Get Started Free
            </Link>
            <Link to="/browse" className="btn-secondary text-base px-8 py-4">
              🔍 Browse Quizzes
            </Link>
          </motion.div>

          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.9 }}
            className="text-gray-600 text-sm mt-6"
          >
            No credit card required · Free forever plan
          </motion.p>
        </div>

        {/* Scroll indicator */}
        <motion.div
          animate={{ y: [0, 8, 0] }}
          transition={{ repeat: Infinity, duration: 1.5 }}
          className="absolute bottom-8 left-1/2 -translate-x-1/2 text-gray-600"
        >
          ↓
        </motion.div>
      </section>

      {/* Stats Section */}
      <section className="py-20 px-4 bg-[#0F0F1A]">
        <div className="max-w-5xl mx-auto">
          <motion.div
            variants={containerVariants}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            className="grid grid-cols-2 md:grid-cols-4 gap-6"
          >
            {stats.map(stat => (
              <motion.div
                key={stat.label}
                variants={itemVariants}
                className="glass-card p-6 text-center"
              >
                <p className="text-4xl font-black gradient-text mb-2">
                  <AnimatedNumber target={stat.value} suffix={stat.suffix} />
                </p>
                <p className="text-gray-500 text-sm">{stat.label}</p>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 px-4">
        <div className="max-w-6xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-14"
          >
            <h2 className="text-4xl font-bold text-white mb-4">
              Everything you need to{' '}
              <span className="gradient-text">level up</span>
            </h2>
            <p className="text-gray-500 max-w-xl mx-auto">A complete quiz platform built for learners, educators, and competitors.</p>
          </motion.div>

          <motion.div
            variants={containerVariants}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5"
          >
            {features.map(feat => (
              <motion.div
                key={feat.title}
                variants={itemVariants}
                whileHover={{ y: -4, scale: 1.01 }}
                className="glass-card p-6 hover:border-primary-500/30 transition-colors"
              >
                <div className="text-4xl mb-4">{feat.icon}</div>
                <h3 className="text-lg font-semibold text-gray-100 mb-2">{feat.title}</h3>
                <p className="text-gray-500 text-sm leading-relaxed">{feat.desc}</p>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* Categories Section */}
      <section className="py-20 px-4 bg-[#0a0a14]">
        <div className="max-w-5xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-10"
          >
            <h2 className="text-3xl font-bold text-white mb-3">Explore Categories</h2>
            <p className="text-gray-500">Something for every curious mind.</p>
          </motion.div>

          <motion.div
            variants={containerVariants}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            className="flex flex-wrap justify-center gap-3"
          >
            {CATEGORIES.map((cat, i) => (
              <motion.div key={cat} variants={itemVariants}>
                <Link
                  to={`/browse?category=${encodeURIComponent(cat)}`}
                  className="flex items-center gap-2 px-5 py-2.5 glass-card hover:border-primary-500/40 hover:bg-primary-500/10 transition-all group"
                >
                  <span className="text-xl group-hover:scale-110 transition-transform">
                    {categoryEmoji(cat)}
                  </span>
                  <span className="text-gray-300 text-sm font-medium group-hover:text-primary-300 transition-colors">
                    {cat}
                  </span>
                </Link>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* CTA Banner */}
      <section className="py-24 px-4">
        <div className="max-w-4xl mx-auto">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-primary-700 via-primary-600 to-accent-600 p-12 text-center"
          >
            <div className="absolute inset-0 bg-black/20" />
            <div className="absolute -top-10 -right-10 w-48 h-48 bg-white/10 rounded-full blur-2xl" />
            <div className="absolute -bottom-10 -left-10 w-48 h-48 bg-white/10 rounded-full blur-2xl" />

            <div className="relative">
              <h2 className="text-4xl font-black text-white mb-4">Ready to test your knowledge?</h2>
              <p className="text-primary-200 mb-8 text-lg">Join QuizMaster today and start your learning journey.</p>
              <Link to="/register" className="inline-block bg-white text-primary-700 font-bold px-8 py-4 rounded-xl hover:bg-primary-50 transition-all hover:-translate-y-1 shadow-lg shadow-black/30">
                Start for Free →
              </Link>
            </div>
          </motion.div>
        </div>
      </section>
    </div>
  );
}
