import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useAuth } from '../contexts/AuthContext';
import { useToast } from '../contexts/ToastContext';
import RegisterForm from '../components/auth/RegisterForm';
import GoogleAuthButton from '../components/auth/GoogleAuthButton';

const pageVariants = {
  initial: { opacity: 0, y: 20 },
  animate: { opacity: 1, y: 0 },
  exit: { opacity: 0, y: -20 },
};

export default function Register() {
  const { register: registerUser } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const [isLoading, setIsLoading] = useState(false);

  const handleRegister = async (data) => {
    setIsLoading(true);
    try {
      await registerUser({ username: data.username, email: data.email, password: data.password });
      toast.success('Account created! Welcome to QuizMaster 🎉');
      navigate('/dashboard');
    } catch (err) {
      toast.error(err.message || 'Registration failed. Please try again.');
    } finally {
      setIsLoading(false);
    }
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
      <div className="hidden lg:flex flex-1 bg-gradient-to-br from-[#0F0F1A] via-accent-900/20 to-primary-900/30 items-center justify-center p-12 relative overflow-hidden">
        <div className="absolute top-20 right-20 w-64 h-64 bg-accent-500/20 rounded-full blur-3xl animate-pulse-slow" />
        <div className="absolute bottom-20 left-20 w-48 h-48 bg-primary-600/20 rounded-full blur-3xl animate-pulse-slow" />

        <div className="relative text-center">
          <div className="text-8xl mb-6">🚀</div>
          <h1 className="text-4xl font-bold text-white mb-4">
            Join{' '}
            <span className="bg-gradient-to-r from-primary-400 to-accent-400 bg-clip-text text-transparent">
              QuizMaster
            </span>
          </h1>
          <p className="text-gray-400 text-lg max-w-sm">
            Create quizzes, compete with friends, earn badges, and become a knowledge master!
          </p>

          <div className="mt-10 space-y-3">
            {['🎯 Create unlimited quizzes', '🏆 Compete on global leaderboards', '🔥 Build daily streaks', '💯 Earn achievement badges'].map(item => (
              <div key={item} className="glass-card px-4 py-3 text-left text-gray-300 text-sm">
                {item}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Right form panel */}
      <div className="flex-1 lg:max-w-md flex items-center justify-center p-8 bg-[#0F0F1A] overflow-y-auto">
        <div className="w-full max-w-md">
          <div className="text-center mb-8">
            <div className="text-4xl mb-3 lg:hidden">🧠</div>
            <h2 className="text-2xl font-bold text-gray-100 mb-2">Create account</h2>
            <p className="text-gray-500 text-sm">Join 50,000+ curious minds</p>
          </div>

          <div className="glass-card p-6 space-y-5">
            <GoogleAuthButton onClick={() => toast.info('Google OAuth coming soon!')} />

            <div className="relative flex items-center">
              <div className="flex-1 h-px bg-white/10" />
              <span className="px-3 text-gray-600 text-xs">or register with email</span>
              <div className="flex-1 h-px bg-white/10" />
            </div>

            <RegisterForm onSubmit={handleRegister} isLoading={isLoading} />
          </div>

          <p className="text-center text-gray-500 text-sm mt-6">
            Already have an account?{' '}
            <Link to="/login" className="text-primary-400 hover:text-primary-300 font-medium transition-colors">
              Sign in
            </Link>
          </p>
        </div>
      </div>
    </motion.div>
  );
}
