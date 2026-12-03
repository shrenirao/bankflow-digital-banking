import { Navigate, Outlet } from 'react-router-dom'
import { useAuth } from '../context/useAuth'
import {
  getHomePathForRole,
  type UserRole,
} from '../services/authToken'

interface ProtectedRouteProps {
  allowedRoles: UserRole[]
}

function ProtectedRoute({ allowedRoles }: ProtectedRouteProps) {
  const { user } = useAuth()

  if (!user) {
    return <Navigate to="/login" replace />
  }

  if (!allowedRoles.includes(user.role)) {
    return <Navigate to={getHomePathForRole(user.role)} replace />
  }

  return <Outlet />
}

export function GuestRoute() {
  const { user } = useAuth()
  return user ? (
    <Navigate to={getHomePathForRole(user.role)} replace />
  ) : (
    <Outlet />
  )
}

export default ProtectedRoute
