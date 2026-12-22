
import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
} from 'react-router-dom'

import { AuthProvider, useAuth } from './context/AuthContext'

import Login from './pages/auth/Login'

import AdminLayout from './layouts/AdminLayout'
import ClientLayout from './layouts/ClientLayout'

import ProtectedRoute from './components/ProtectedRoute'

import AdminDashboard from './pages/admin/Dashboard'
import Clients from './pages/admin/Clients'
import AdminReminders from './pages/admin/Reminders'

import ClientDashboard from './pages/client/Dashboard'
import ClientReminders from './pages/client/Reminders'

function HomeRedirect() {
  const { user } = useAuth()

  if (!user) return <Navigate to="/login" replace />

  return (
    <Navigate
      to={
        user.role === 'SUPER_ADMIN'
          ? '/admin/dashboard'
          : '/client/dashboard'
      }
      replace
    />
  )
}

function Unauthorized() {
  return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="text-center">
        <h1 className="text-3xl font-bold">403</h1>
        <p className="text-slate-500 mt-2">
          You are not authorized to access this page.
        </p>
      </div>
    </div>
  )
}

function AppRoutes() {
  return (
    <Routes>

      <Route path="/login" element={<Login />} />

      <Route element={<ProtectedRoute allowedRole="SUPER_ADMIN" />}>
        <Route path="/admin" element={<AdminLayout />}>
          <Route path="dashboard" element={<AdminDashboard />} />
          <Route path="clients" element={<Clients />} />
          <Route path="reminders" element={<AdminReminders />} />
        </Route>
      </Route>

      <Route element={<ProtectedRoute allowedRole="CLIENT" />}>
        <Route path="/client" element={<ClientLayout />}>
          <Route path="dashboard" element={<ClientDashboard />} />
          <Route path="reminders" element={<ClientReminders />} />
        </Route>
      </Route>

      <Route path="/unauthorized" element={<Unauthorized />} />

      <Route path="/" element={<HomeRedirect />} />

      <Route path="*" element={<HomeRedirect />} />

    </Routes>
  )
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <AppRoutes />
      </AuthProvider>
    </BrowserRouter>
  )
}
