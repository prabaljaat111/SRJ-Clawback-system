import { Routes, Route, Navigate } from 'react-router-dom'
import { AuthProvider } from './context/AuthContext'
import { PrivateRoute, RoleRoute } from './components/layout/PrivateRoute'
import DashboardLayout from './components/layout/DashboardLayout'
import LoginPage    from './pages/LoginPage'
import OverviewPage from './pages/OverviewPage'
import DataPage     from './pages/DataPage'
import AnalyticsPage from './pages/AnalyticsPage'
import UsersPage    from './pages/admin/UsersPage'

export default function App() {
  return (
    <AuthProvider>
      <Routes>
        {/* Public */}
        <Route path="/login" element={<LoginPage />} />

        {/* Protected dashboard */}
        <Route
          path="/dashboard"
          element={
            <PrivateRoute>
              <DashboardLayout />
            </PrivateRoute>
          }
        >
          <Route index element={<OverviewPage />} />
          <Route path="data" element={<DataPage />} />
          <Route path="analytics" element={<AnalyticsPage />} />
          <Route
            path="users"
            element={
              <RoleRoute allowedRoles={['admin']}>
                <UsersPage />
              </RoleRoute>
            }
          />
        </Route>

        {/* Catch-all */}
        <Route path="*" element={<Navigate to="/dashboard" replace />} />
      </Routes>
    </AuthProvider>
  )
}
