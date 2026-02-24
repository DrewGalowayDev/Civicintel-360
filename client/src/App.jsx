import { Routes, Route, Navigate } from 'react-router-dom';
import { lazy, Suspense, useEffect } from 'react';
import { useAuthStore } from './stores/authStore';
import { connectSocket, disconnectSocket } from './lib/socket';

// Layouts
import PublicLayout from './layouts/PublicLayout';
import DashboardLayout from './layouts/DashboardLayout';
import LoadingScreen from './components/ui/LoadingScreen';

// Lazy-loaded pages
const Landing = lazy(() => import('./pages/Landing'));
const Login = lazy(() => import('./pages/auth/Login'));
const Register = lazy(() => import('./pages/auth/Register'));
const ForgotPassword = lazy(() => import('./pages/auth/ForgotPassword'));

// Citizen
const CitizenDashboard = lazy(() => import('./pages/citizen/CitizenDashboard'));
const SubmitReport = lazy(() => import('./pages/citizen/SubmitReport'));
const MyReports = lazy(() => import('./pages/citizen/MyReports'));
const ReportDetail = lazy(() => import('./pages/citizen/ReportDetail'));
const PublicAlerts = lazy(() => import('./pages/citizen/PublicAlerts'));
const Profile = lazy(() => import('./pages/citizen/Profile'));

// Governance
const GovDashboard = lazy(() => import('./pages/governance/GovDashboard'));
const RiskIndex = lazy(() => import('./pages/governance/RiskIndex'));
const CountyAnalytics = lazy(() => import('./pages/governance/CountyAnalytics'));
const BudgetTracker = lazy(() => import('./pages/governance/BudgetTracker'));
const AllReports = lazy(() => import('./pages/governance/AllReports'));
const DepartmentScores = lazy(() => import('./pages/governance/DepartmentScores'));

// Security
const SecurityDashboard = lazy(() => import('./pages/security/SecurityDashboard'));
const ConflictMap = lazy(() => import('./pages/security/ConflictMap'));
const ThreatAlerts = lazy(() => import('./pages/security/ThreatAlerts'));

// Admin
const AdminDashboard = lazy(() => import('./pages/admin/AdminDashboard'));
const UserManagement = lazy(() => import('./pages/admin/UserManagement'));
const SystemSettings = lazy(() => import('./pages/admin/SystemSettings'));
const AuditLogPage = lazy(() => import('./pages/admin/AuditLogPage'));

// Protected route wrapper — DEV MODE: allow access without login
function ProtectedRoute({ children, roles }) {
  const { isAuthenticated, user } = useAuthStore();
  // In dev mode, skip auth check to allow dashboard access
  if (!isAuthenticated) {
    // Auto-set a demo user so dashboard renders with all sections
    const store = useAuthStore.getState();
    if (!store.isAuthenticated) {
      store.setAuth(
        { id: 0, uuid: 'dev', full_name: 'Dev User', email: 'dev@civicintel.ke', role: 'super_admin', county_id: 1 },
        'dev-token',
        'dev-refresh'
      );
    }
  }
  // Skip role check in dev mode
  return children;
}

function App() {
  const { isAuthenticated } = useAuthStore();

  useEffect(() => {
    if (isAuthenticated) {
      connectSocket();
    } else {
      disconnectSocket();
    }
    return () => disconnectSocket();
  }, [isAuthenticated]);

  return (
    <Suspense fallback={<LoadingScreen />}>
      <Routes>
        {/* Public */}
        <Route element={<PublicLayout />}>
          <Route path="/" element={<Landing />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/forgot-password" element={<ForgotPassword />} />
          <Route path="/alerts" element={<PublicAlerts />} />
        </Route>

        {/* Dashboard — Protected */}
        <Route element={<ProtectedRoute><DashboardLayout /></ProtectedRoute>}>
          {/* Citizen */}
          <Route path="/dashboard" element={<CitizenDashboard />} />
          <Route path="/submit-report" element={<SubmitReport />} />
          <Route path="/my-reports" element={<MyReports />} />
          <Route path="/reports/:id" element={<ReportDetail />} />
          <Route path="/profile" element={<Profile />} />

          {/* Governance */}
          <Route path="/governance" element={
            <ProtectedRoute roles={['officer', 'analyst', 'admin', 'super_admin']}>
              <GovDashboard />
            </ProtectedRoute>
          } />
          <Route path="/governance/risk" element={
            <ProtectedRoute roles={['analyst', 'admin', 'super_admin']}>
              <RiskIndex />
            </ProtectedRoute>
          } />
          <Route path="/governance/county/:id" element={<CountyAnalytics />} />
          <Route path="/governance/budget" element={<BudgetTracker />} />
          <Route path="/governance/reports" element={
            <ProtectedRoute roles={['officer', 'analyst', 'admin', 'super_admin']}>
              <AllReports />
            </ProtectedRoute>
          } />
          <Route path="/governance/departments" element={<DepartmentScores />} />

          {/* Security */}
          <Route path="/security" element={
            <ProtectedRoute roles={['security', 'admin', 'super_admin']}>
              <SecurityDashboard />
            </ProtectedRoute>
          } />
          <Route path="/security/conflict-map" element={
            <ProtectedRoute roles={['security', 'admin', 'super_admin']}>
              <ConflictMap />
            </ProtectedRoute>
          } />
          <Route path="/security/alerts" element={
            <ProtectedRoute roles={['security', 'admin', 'super_admin']}>
              <ThreatAlerts />
            </ProtectedRoute>
          } />

          {/* Admin */}
          <Route path="/admin" element={
            <ProtectedRoute roles={['admin', 'super_admin']}>
              <AdminDashboard />
            </ProtectedRoute>
          } />
          <Route path="/admin/users" element={
            <ProtectedRoute roles={['admin', 'super_admin']}>
              <UserManagement />
            </ProtectedRoute>
          } />
          <Route path="/admin/settings" element={
            <ProtectedRoute roles={['super_admin']}>
              <SystemSettings />
            </ProtectedRoute>
          } />
          <Route path="/admin/audit" element={
            <ProtectedRoute roles={['admin', 'super_admin']}>
              <AuditLogPage />
            </ProtectedRoute>
          } />
        </Route>

        {/* Catch all */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Suspense>
  );
}

export default App;
