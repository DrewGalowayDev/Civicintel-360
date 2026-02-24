import { Outlet } from 'react-router-dom';
import Sidebar from '../components/layout/Sidebar';
import TopBar from '../components/layout/TopBar';
import RealTimeProvider from '../components/realtime/RealTimeProvider';
import { useUIStore } from '../stores/uiStore';

export default function DashboardLayout() {
  const { sidebarOpen } = useUIStore();

  return (
    <RealTimeProvider>
      <div className="flex h-screen bg-dark-900 kenya-grid overflow-hidden">
        <Sidebar />
        <div className={`flex-1 flex flex-col transition-all duration-300 ${sidebarOpen ? 'ml-64' : 'ml-20'}`}>
          <TopBar />
          <main className="flex-1 overflow-y-auto p-6">
            <div className="animate-in">
              <Outlet />
            </div>
          </main>
        </div>
      </div>
    </RealTimeProvider>
  );
}
