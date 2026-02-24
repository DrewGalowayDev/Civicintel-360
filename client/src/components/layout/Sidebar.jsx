import { NavLink, useNavigate } from 'react-router-dom';
import { useAuthStore } from '../../stores/authStore';
import { useUIStore } from '../../stores/uiStore';
import {
  LayoutDashboard, FileText, PlusCircle, BarChart3, Shield,
  Users, Settings, MapPin, AlertTriangle, TrendingUp,
  ChevronLeft, ChevronRight, LogOut, Building2, Wallet,
  ClipboardList, Globe2, Activity
} from 'lucide-react';

const navSections = [
  {
    title: 'Citizen',
    roles: ['citizen', 'officer', 'analyst', 'security', 'admin', 'super_admin'],
    links: [
      { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
      { to: '/submit-report', label: 'Submit Report', icon: PlusCircle },
      { to: '/my-reports', label: 'My Reports', icon: FileText },
      { to: '/alerts', label: 'Public Alerts', icon: AlertTriangle },
    ],
  },
  {
    title: 'Governance',
    roles: ['officer', 'analyst', 'admin', 'super_admin'],
    links: [
      { to: '/governance', label: 'Gov Dashboard', icon: BarChart3 },
      { to: '/governance/risk', label: 'Risk Index', icon: TrendingUp },
      { to: '/governance/reports', label: 'All Reports', icon: ClipboardList },
      { to: '/governance/budget', label: 'Budget Tracker', icon: Wallet },
      { to: '/governance/departments', label: 'Departments', icon: Building2 },
    ],
  },
  {
    title: 'Security',
    roles: ['security', 'admin', 'super_admin'],
    links: [
      { to: '/security', label: 'Security Hub', icon: Shield },
      { to: '/security/conflict-map', label: 'Conflict Map', icon: MapPin },
      { to: '/security/alerts', label: 'Threat Alerts', icon: AlertTriangle },
    ],
  },
  {
    title: 'Administration',
    roles: ['admin', 'super_admin'],
    links: [
      { to: '/admin', label: 'Admin Panel', icon: Activity },
      { to: '/admin/users', label: 'User Management', icon: Users },
      { to: '/admin/settings', label: 'Settings', icon: Settings },
      { to: '/admin/audit', label: 'Audit Log', icon: Globe2 },
    ],
  },
];

export default function Sidebar() {
  const { user, logout } = useAuthStore();
  const { sidebarOpen, toggleSidebar } = useUIStore();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <aside className={`fixed left-0 top-0 h-screen bg-dark-800 border-r border-dark-600 
      flex flex-col z-40 transition-all duration-300 ${sidebarOpen ? 'w-64' : 'w-20'}`}>
      
      {/* Logo */}
      <div className="flex items-center gap-3 px-4 h-16 border-b border-dark-600">
        <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary-500 to-accent-500 
          flex items-center justify-center text-white font-bold text-lg shrink-0">
          CI
        </div>
        {sidebarOpen && (
          <div className="overflow-hidden">
            <h1 className="text-sm font-bold text-white whitespace-nowrap">CivicIntel</h1>
            <p className="text-xs text-primary-400 whitespace-nowrap">Kenya Intelligence</p>
          </div>
        )}
      </div>

      {/* Nav */}
      <nav className="flex-1 overflow-y-auto py-4 px-3 space-y-6">
        {navSections.map((section) => {
          if (!section.roles.includes(user?.role)) return null;
          return (
            <div key={section.title}>
              {sidebarOpen && (
                <p className="px-3 mb-2 text-xs font-semibold text-gray-500 uppercase tracking-wider">
                  {section.title}
                </p>
              )}
              <div className="space-y-1">
                {section.links.map((link) => (
                  <NavLink
                    key={link.to}
                    to={link.to}
                    className={({ isActive }) =>
                      `flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-200
                      ${isActive
                        ? 'bg-primary-600/15 text-primary-400 border-l-2 border-primary-500'
                        : 'text-gray-400 hover:bg-dark-700 hover:text-white'
                      }
                      ${!sidebarOpen ? 'justify-center' : ''}`
                    }
                    title={link.label}
                  >
                    <link.icon size={20} className="shrink-0" />
                    {sidebarOpen && <span>{link.label}</span>}
                  </NavLink>
                ))}
              </div>
            </div>
          );
        })}
      </nav>

      {/* Footer */}
      <div className="border-t border-dark-600 p-3 space-y-2">
        <button onClick={handleLogout}
          className={`flex items-center gap-3 w-full px-3 py-2.5 rounded-xl text-sm
            text-gray-400 hover:bg-red-500/10 hover:text-red-400 transition-colors
            ${!sidebarOpen ? 'justify-center' : ''}`}>
          <LogOut size={20} />
          {sidebarOpen && <span>Logout</span>}
        </button>
      </div>

      {/* Toggle */}
      <button onClick={toggleSidebar}
        className="absolute -right-3 top-20 w-6 h-6 rounded-full bg-dark-700 border border-dark-500
          flex items-center justify-center text-gray-400 hover:text-white hover:border-primary-500 transition-colors">
        {sidebarOpen ? <ChevronLeft size={14} /> : <ChevronRight size={14} />}
      </button>
    </aside>
  );
}
