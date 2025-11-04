import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { I18nextProvider } from 'react-i18next';
import i18n from './utils/i18n';
// import useAuthStore from './store/authStore'; // unused - removed to satisfy linter

// Layout
import Layout from './components/layout/Layout';
import ProtectedRoute from './components/common/ProtectedRoute';

// Citizen Pages
import Home from './pages/citizen/Home';
import RegisterComplaint from './pages/citizen/RegisterComplaint';
import TrackComplaint from './pages/citizen/TrackComplaint';
import PollutionTracker from './pages/citizen/PollutionTracker';
import Payments from './pages/citizen/Payments';
import GreenCredits from './pages/citizen/GreenCredits';
import SolarFeasibility from './pages/citizen/SolarFeasibility';
import Plantations from './pages/citizen/Plantations';
import AddPlantation from './pages/citizen/AddPlantation';
import Profile from './pages/citizen/Profile';

// Auth Pages
import Login from './pages/auth/Login';
import Register from './pages/auth/Register';

// Admin Pages
import AdminDashboard from './pages/admin/Dashboard';
import AdminGrievances from './pages/admin/Grievances';
import AdminPollution from './pages/admin/Pollution';
import AdminRevenue from './pages/admin/Revenue';
import AdminPlantations from './pages/admin/Plantations';
import AdminSolar from './pages/admin/Solar';
import AdminUsers from './pages/admin/Users';
import AdminLogs from './pages/admin/Logs';
import NGODashboard from './pages/admin/NGODashboard';

function App() {
  return (
    <I18nextProvider i18n={i18n}>
      <Router>
        <Routes>
          {/* Public Routes */}
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />

          {/* Citizen Routes */}
          <Route
            path="/"
            element={
              
                <Layout>
                  <Home />
                </Layout>
              
            }
          />
          <Route
            path="/complaint/new"
            element={
              <ProtectedRoute>
                <RegisterComplaint />
              </ProtectedRoute>
            }
          />
          <Route
            path="/complaint/status"
            element={
              <ProtectedRoute>
                <Layout>
                  <TrackComplaint />
                </Layout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/pollution"
            element={
              <ProtectedRoute>
                <PollutionTracker />
              </ProtectedRoute>
            }
          />
          <Route
            path="/payments"
            element={
              <ProtectedRoute>
                <Layout>
                  <Payments />
                </Layout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/credits"
            element={
              <ProtectedRoute>
                <Layout>
                  <GreenCredits />
                </Layout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/solar"
            element={
              <ProtectedRoute>
                <Layout>
                  <SolarFeasibility />
                </Layout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/plantations"
            element={
              <ProtectedRoute>
                <Layout>
                  <Plantations />
                </Layout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/plantations/add"
            element={
              <ProtectedRoute>
                <AddPlantation />
              </ProtectedRoute>
            }
          />
          <Route
            path="/profile"
            element={
              <ProtectedRoute>
                <Layout>
                  <Profile />
                </Layout>
              </ProtectedRoute>
            }
          />

          {/* Admin Routes */}
          <Route
            path="/admin"
            element={
              <ProtectedRoute allowedRoles={['Admin']}>
                <Layout>
                  <AdminDashboard />
                </Layout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/grievances"
            element={
              <ProtectedRoute allowedRoles={['Admin']}>
                <Layout>
                  <AdminGrievances />
                </Layout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/pollution"
            element={
              <ProtectedRoute allowedRoles={['Admin']}>
                <Layout>
                  <AdminPollution />
                </Layout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/revenue"
            element={
              <ProtectedRoute allowedRoles={['Admin']}>
                <Layout>
                  <AdminRevenue />
                </Layout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/plantations"
            element={
              <ProtectedRoute allowedRoles={['Admin']}>
                <Layout>
                  <AdminPlantations />
                </Layout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/solar"
            element={
              <ProtectedRoute allowedRoles={['Admin']}>
                <Layout>
                  <AdminSolar />
                </Layout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/users"
            element={
              <ProtectedRoute allowedRoles={['Admin']}>
                <Layout>
                  <AdminUsers />
                </Layout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/logs"
            element={
              <ProtectedRoute allowedRoles={['Admin']}>
                <Layout>
                  <AdminLogs />
                </Layout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/ngo"
            element={
              <ProtectedRoute allowedRoles={['NGO', 'Admin']}>
                <NGODashboard />
              </ProtectedRoute>
            }
          />

          {/* 404 */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Router>
    </I18nextProvider>
  );
}

export default App;
