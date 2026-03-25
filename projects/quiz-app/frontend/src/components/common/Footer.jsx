import { Link } from 'react-router-dom';

export default function Footer() {
  return (
    <footer className="bg-[#0a0a14] border-t border-white/5 py-12 mt-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* Brand */}
          <div className="col-span-1 md:col-span-2">
            <div className="flex items-center gap-2 mb-4">
              <span className="text-2xl">🧠</span>
              <span className="text-xl font-bold bg-gradient-to-r from-primary-400 to-accent-400 bg-clip-text text-transparent">
                QuizMaster
              </span>
            </div>
            <p className="text-gray-500 text-sm max-w-xs leading-relaxed">
              The ultimate quiz platform for curious minds. Test your knowledge, challenge friends, and climb the leaderboard.
            </p>
          </div>

          {/* Links */}
          <div>
            <h4 className="text-gray-300 font-semibold mb-4 text-sm">Explore</h4>
            <ul className="space-y-2">
              {[
                { to: '/browse', label: 'Browse Quizzes' },
                { to: '/leaderboard', label: 'Leaderboard' },
                { to: '/register', label: 'Join Free' },
              ].map(link => (
                <li key={link.to}>
                  <Link to={link.to} className="text-gray-500 hover:text-gray-300 text-sm transition-colors">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h4 className="text-gray-300 font-semibold mb-4 text-sm">Account</h4>
            <ul className="space-y-2">
              {[
                { to: '/login', label: 'Login' },
                { to: '/register', label: 'Register' },
                { to: '/dashboard', label: 'Dashboard' },
              ].map(link => (
                <li key={link.to}>
                  <Link to={link.to} className="text-gray-500 hover:text-gray-300 text-sm transition-colors">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="border-t border-white/5 mt-8 pt-6 flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="text-gray-600 text-xs">
            © {new Date().getFullYear()} QuizMaster. Built with ❤️ for curious minds.
          </p>
          <div className="flex items-center gap-4">
            <span className="text-gray-600 text-xs">Made with React + Tailwind</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
