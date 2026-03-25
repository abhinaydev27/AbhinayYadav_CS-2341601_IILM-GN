import { motion } from 'framer-motion';
import { formatDate } from '../../utils/formatters';
import Badge from '../common/Badge';

export default function UserTable({ users = [], onRoleChange, onToggleActive }) {
  return (
    <div className="glass-card overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr className="border-b border-white/10">
              {['User', 'Email', 'Role', 'Joined', 'Status', 'Actions'].map(h => (
                <th key={h} className="px-4 py-3 text-left text-xs font-semibold text-gray-400 uppercase tracking-wider">
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-white/5">
            {users.map((user, i) => (
              <motion.tr
                key={user._id}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: i * 0.05 }}
                className="hover:bg-white/5 transition-colors"
              >
                <td className="px-4 py-3">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full bg-gradient-to-br from-primary-500 to-accent-500 flex items-center justify-center text-white text-xs font-bold">
                      {user.username?.[0]?.toUpperCase()}
                    </div>
                    <span className="text-gray-200 text-sm font-medium">{user.username}</span>
                  </div>
                </td>
                <td className="px-4 py-3 text-gray-400 text-sm">{user.email}</td>
                <td className="px-4 py-3">
                  <select
                    value={user.role}
                    onChange={(e) => onRoleChange?.(user._id, e.target.value)}
                    className="bg-white/5 border border-white/10 text-gray-300 text-xs rounded-lg px-2 py-1"
                  >
                    <option value="user">User</option>
                    <option value="creator">Creator</option>
                    <option value="admin">Admin</option>
                  </select>
                </td>
                <td className="px-4 py-3 text-gray-500 text-sm">{formatDate(user.createdAt)}</td>
                <td className="px-4 py-3">
                  <Badge variant={user.isActive !== false ? 'success' : 'error'}>
                    {user.isActive !== false ? 'Active' : 'Inactive'}
                  </Badge>
                </td>
                <td className="px-4 py-3">
                  <button
                    onClick={() => onToggleActive?.(user._id)}
                    className={`text-xs px-3 py-1.5 rounded-lg border transition-all ${
                      user.isActive !== false
                        ? 'border-rose-500/30 text-rose-400 hover:bg-rose-500/10'
                        : 'border-emerald-500/30 text-emerald-400 hover:bg-emerald-500/10'
                    }`}
                  >
                    {user.isActive !== false ? 'Deactivate' : 'Activate'}
                  </button>
                </td>
              </motion.tr>
            ))}
          </tbody>
        </table>
        {!users.length && (
          <div className="text-center py-12 text-gray-500">No users found.</div>
        )}
      </div>
    </div>
  );
}
