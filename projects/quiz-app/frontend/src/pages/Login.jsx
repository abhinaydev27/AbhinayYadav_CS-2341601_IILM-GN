import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useAuth } from '../contexts/AuthContext';
import { useToast } from '../contexts/ToastContext';
import LoginForm from '../components/auth/LoginForm';
import GoogleAuthButton from '../components/auth/GoogleAuthButton';

const pageVariants = {
  initial: { opacity: 0, y: 20 },
  animate: { opacity: 1, y: 0 },
  exit: { opacity: 0, y: -20 },
};

export default function Login() {
  const { login } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const [isLoading, setIsLoading] = useState(false);

  const handleLogin = async (data) => {
    setIsLoading(true);
    try {
      await login(data);
      toast.success('Welcome back! 🎉');
      navigate('/dashboard');
    } catch (err) {
      toast.error(err.message || 'Invalid credentials. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleGoogleLogin = () => {
    toast.info('Google OAuth coming soon!');
  };

  return (
    <motion.div
      variants={pageVariants}
      initial="initial"
      animate="animate"
      exit="exit"
      transition={{ duration: 0.4 }}
      className="min-h-screen flex"
    >
      {/* Left decorative panel */}
      <div className="hidden lg:flex flex-1 bg-gradient-to-br from-[#0F0F1A] via-primary-900/30 to-accent-900/20 items-center justify-center p-12 relative overflow-hidden">
        {/* Animated blobs */}
        <div className="absolute top-20 left-20 w-64 h-64 bg-primary-600/20 rounded-full blur-3xl animate-pulse-slow" />
        <div className="absolute bottom-20 right-20 w-48 h-48 bg-accent-500/20 rounded-full blur-3xl animate-pulse-slow" style={{ animationDelay: '1.5s' }} />

        <div className="relative text-center">
          <div className="text-8xl mb-6 animate-bounce-gentle">🧠</div>
          <h1 className="text-4xl font-bold text-white mb-4">
            Welcome to{' '}
            <span className="bg-gradient-to-r from-primary-400 to-accent-400 bg-clip-text text-transparent">
              QuizMaster
            </span>
          </h1>
          <p className="text-gray-400 text-lg max-w-sm">
            Test your knowledge, challenge friends, and climb the leaderboard!
          </p>

          {/* Stats teaser */}
          <div className="mt-10 grid grid-cols-3 gap-4">
            {[
              { value: '10K+', label: 'Quizzes' },
              { value: '50K+', label: 'Players' },
              { value: '1M+', label: 'Attempts' },
            ].map(stat => (
              <div key={stat.label} className="glass-card p-4 text-center">
                <p className="text-2xl font-bold gradient-text">{stat.value}</p>
                <p className="text-gray-500 text-xs mt-1">{stat.label}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Right form panel */}
      <div className="flex-1 lg:max-w-md flex items-center justify-center p-8 bg-[#0F0F1A]">
        <div className="w-full max-w-md">
          <div className="text-center mb-8">
            <div className="text-4xl mb-3 lg:hidden">🧠</div>
            <h2 className="text-2xl font-bold text-gray-100 mb-2">Sign in</h2>
            <p className="text-gray-500 text-sm">Enter your credentials to continue</p>
          </div>

          <div className="glass-card p-6 space-y-5">
            <GoogleAuthButton onClick={handleGoogleLogin} />

            <div className="relative flex items-center">
              <div className="flex-1 h-px bg-white/10" />
              <span className="px-3 text-gray-600 text-xs">or continue with email</span>
              <div className="flex-1 h-px bg-white/10" />
            </div>

            <LoginForm onSubmit={handleLogin} isLoading={isLoading} />
          </div>

          <p className="text-center text-gray-500 text-sm mt-6">
            Don't have an account?{' '}
            <Link to="/register" className="text-primary-400 hover:text-primary-300 font-medium transition-colors">
              Sign up free
            </Link>
          </p>
        </div>
      </div>
    </motion.div>
  );
}
