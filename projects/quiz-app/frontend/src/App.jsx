import { Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { AnimatePresence } from 'framer-motion';
import { useAuth } from './contexts/AuthContext';

// Layout components
import Navbar from './components/common/Navbar';
import Footer from './components/common/Footer';

// Pages
import Home from './pages/Home';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import QuizBrowser from './pages/QuizBrowser';
import QuizDetail from './pages/QuizDetail';
import QuizPlay from './pages/QuizPlay';
import QuizCreate from './pages/QuizCreate';
import QuizEdit from './pages/QuizEdit';
import QuizResults from './pages/QuizResults';
import Leaderboard from './pages/Leaderboard';
import Profile from './pages/Profile';
import AdminPanel from './pages/AdminPanel';
import NotFound from './pages/NotFound';

// Protected route wrapper
function ProtectedRoute({ children, adminOnly = false }) {
  const { isAuthenticated, isLoading, user } = useAuth();
  if (isLoading) return (
    <div className="min-h-screen flex items-center justify-center bg-[#0F0F1A] dark:bg-[#0F0F1A]">
      <div className="w-12 h-12 border-4 border-primary-500 border-t-transparent rounded-full animate-spin" />
    </div>
  );
  if (!isAuthenticated) return <Navigate to="/login" replace />;
  if (adminOnly && user?.role !== 'admin') return <Navigate to="/dashboard" replace />;
  return children;
}

// Pages that show footer
const PUBLIC_PATHS_WITH_FOOTER = ['/', '/browse', '/leaderboard'];

export default function App() {
  const location = useLocation();
  const showFooter = PUBLIC_PATHS_WITH_FOOTER.includes(location.pathname);

  return (
    <div className="min-h-screen dark:bg-[#0F0F1A] bg-[#F8F7FF] transition-colors duration-300">
      <Navbar />
      <main>
        <AnimatePresence mode="wait">
          <Routes location={location} key={location.pathname}>
            {/* Public routes */}
            <Route path="/" element={<Home />} />
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            <Route path="/browse" element={<QuizBrowser />} />
            <Route path="/leaderboard" element={<Leaderboard />} />
            <Route path="/quiz/:id" element={<QuizDetail />} />

            {/* Protected routes */}
            <Route path="/dashboard" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
            <Route path="/quiz/:id/play" element={<ProtectedRoute><QuizPlay /></ProtectedRoute>} />
            <Route path="/quiz/:id/results" element={<ProtectedRoute><QuizResults /></ProtectedRoute>} />
            <Route path="/quiz/create" element={<ProtectedRoute><QuizCreate /></ProtectedRoute>} />
            <Route path="/quiz/:id/edit" element={<ProtectedRoute><QuizEdit /></ProtectedRoute>} />
            <Route path="/profile" element={<ProtectedRoute><Profile /></ProtectedRoute>} />
            <Route path="/profile/:username" element={<Profile />} />

            {/* Admin routes */}
            <Route path="/admin" element={<ProtectedRoute adminOnly><AdminPanel /></ProtectedRoute>} />

            {/* 404 */}
            <Route path="*" element={<NotFound />} />
          </Routes>
        </AnimatePresence>
      </main>
      {showFooter && <Footer />}
    </div>
  );
}
