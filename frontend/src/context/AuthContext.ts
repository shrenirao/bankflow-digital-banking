import { createContext } from 'react'
import type { LoginRequest, RegisterRequest } from '../services/authApi'
import type { AuthenticatedUser } from '../services/authToken'

export type AuthStatus = 'authenticated' | 'unauthenticated'

export interface AuthContextValue {
  user: AuthenticatedUser | null
  token: string | null
  status: AuthStatus
  isAuthenticated: boolean
  login: (request: LoginRequest) => Promise<AuthenticatedUser>
  register: (request: RegisterRequest) => Promise<AuthenticatedUser>
  logout: () => void
}

export const AuthContext = createContext<AuthContextValue | null>(null)
