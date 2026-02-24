import { useNavigate } from 'react-router-dom';
import { useAuthStore } from '../../stores/authStore';
import { useUnreadCount } from '../../hooks/useApi';
import { Bell, Search, User } from 'lucide-react';
import { getInitials } from '../../lib/utils';

export default function TopBar() {
  const { user } = useAuthStore();
  const navigate = useNavigate();
  const { data: unreadData } = useUnreadCount();
  const unreadCount = unreadData?.data?.count || 0;

  return (
    <header className="h-16 border-b border-dark-600 bg-dark-800/80 backdrop-blur-sm flex items-center justify-between px-6">
      <div className="flex items-center gap-4">
        <div className="relative">
          <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" />
          <input
            type="text"
            placeholder="Search reports, counties..."
            className="pl-10 pr-4 py-2 w-80 bg-dark-700 border border-dark-600 rounded-xl text-sm text-gray-300
              placeholder-gray-500 focus:outline-none focus:border-primary-500 transition-colors"
          />
        </div>
      </div>

      <div className="flex items-center gap-4">
        {/* Notifications */}
        <button
          onClick={() => navigate('/admin')}
          className="relative p-2 rounded-xl text-gray-400 hover:bg-dark-700 hover:text-white transition-colors"
        >
          <Bell size={20} />
          {unreadCount > 0 && (
            <span className="absolute -top-1 -right-1 w-5 h-5 bg-secondary-500 rounded-full text-xs text-white
              flex items-center justify-center font-bold">
              {unreadCount > 9 ? '9+' : unreadCount}
            </span>
          )}
        </button>

        {/* User */}
        <button
          onClick={() => navigate('/profile')}
          className="flex items-center gap-3 px-3 py-1.5 rounded-xl hover:bg-dark-700 transition-colors"
        >
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-primary-500 to-accent-500
            flex items-center justify-center text-white text-xs font-bold">
            {getInitials(user?.full_name)}
          </div>
          <div className="text-left hidden md:block">
            <p className="text-sm font-medium text-gray-200">{user?.full_name}</p>
            <p className="text-xs text-gray-500 capitalize">{user?.role?.replace('_', ' ')}</p>
          </div>
        </button>
      </div>
    </header>
  );
}
