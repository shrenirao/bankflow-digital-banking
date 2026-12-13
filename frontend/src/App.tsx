import { useEffect } from 'react'
import {
  BrowserRouter,
  Navigate,
  Route,
  Routes,
  useLocation,
} from 'react-router-dom'
import AuthProvider from './context/AuthProvider'
import DashboardProvider from './context/DashboardProvider'
import LoginPage from './pages/LoginPage'
import RegisterPage from './pages/RegisterPage'
import CustomerDashboard from './pages/CustomerDashboard'
import CustomerApplicationDetails from './pages/CustomerApplicationDetails'
import AgentDashboard from './pages/AgentDashboard'
import AdminDashboard from './pages/AdminDashboard'
import { getHomePathForRole } from './services/authToken'
import { useAuth } from './context/useAuth'
import ProtectedRoute, { GuestRoute } from './routing/ProtectedRoute'

function HomeRedirect() {
  const { user } = useAuth()
  return (
    <Navigate
      to={user ? getHomePathForRole(user.role) : '/login'}
      replace
    />
  )
}

function RouteTitle() {
  const { pathname } = useLocation()

  useEffect(() => {
    const titles: Record<string, string> = {
      '/login': 'Sign in | BankFlow',
      '/register': 'Create account | BankFlow',
      '/customer/dashboard': 'Customer dashboard | BankFlow',
      '/agent/dashboard': 'Agent workspace | BankFlow',
      '/admin/dashboard': 'Admin workspace | BankFlow',
    }

    document.title = pathname.startsWith('/customer/applications/')
      ? 'Application details | BankFlow'
      : (titles[pathname] ?? 'BankFlow | Digital Banking')
  }, [pathname])

  return null
}

function AppRoutes() {
  return (
    <>
      <RouteTitle />
      <Routes>
        <Route path="/" element={<HomeRedirect />} />
        <Route element={<GuestRoute />}>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
        </Route>
        <Route element={<ProtectedRoute allowedRoles={['Customer']} />}>
          <Route
            path="/customer/dashboard"
            element={
              <DashboardProvider>
                <CustomerDashboard />
              </DashboardProvider>
            }
          />
          <Route
            path="/customer/applications/:id"
            element={<CustomerApplicationDetails />}
          />
        </Route>
        <Route element={<ProtectedRoute allowedRoles={['Agent']} />}>
          <Route
            path="/agent/dashboard"
            element={<AgentDashboard />}
          />
        </Route>
        <Route element={<ProtectedRoute allowedRoles={['Admin']} />}>
          <Route
            path="/admin/dashboard"
            element={<AdminDashboard />}
          />
        </Route>
        <Route path="*" element={<HomeRedirect />} />
      </Routes>
    </>
  )
}

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <AppRoutes />
      </AuthProvider>
    </BrowserRouter>
  )
}

export default App
