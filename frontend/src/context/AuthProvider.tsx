import { useState, type ReactNode } from 'react'
import { AuthContext } from './AuthContext'
import {
  loginWithApi,
  registerWithApi,
  type LoginRequest,
  type RegisterRequest,
} from '../services/authApi'
import {
  getAuthenticatedUser,
  type AuthenticatedUser,
} from '../services/authToken'

const SESSION_TOKEN_KEY = 'bankflow.auth.token'

interface AuthSession {
  token: string
  user: AuthenticatedUser
}

interface AuthProviderProps {
  children: ReactNode
}

function restoreSession(): AuthSession | null {
  const token = window.sessionStorage.getItem(SESSION_TOKEN_KEY)

  if (!token) {
    return null
  }

  try {
    return { token, user: getAuthenticatedUser(token) }
  } catch {
    window.sessionStorage.removeItem(SESSION_TOKEN_KEY)
    return null
  }
}

function AuthProvider({ children }: AuthProviderProps) {
  const [session, setSession] = useState<AuthSession | null>(restoreSession)

  function storeToken(token: string) {
    const user = getAuthenticatedUser(token)
    window.sessionStorage.setItem(SESSION_TOKEN_KEY, token)
    setSession({ token, user })
    return user
  }

  async function login(request: LoginRequest) {
    const response = await loginWithApi(request)
    return storeToken(response.token)
  }

  async function register(request: RegisterRequest) {
    const response = await registerWithApi(request)
    return storeToken(response.token)
  }

  function logout() {
    window.sessionStorage.removeItem(SESSION_TOKEN_KEY)
    setSession(null)
  }

  const value = {
    user: session?.user ?? null,
    token: session?.token ?? null,
    status: session ? ('authenticated' as const) : ('unauthenticated' as const),
    isAuthenticated: session !== null,
    login,
    register,
    logout,
  }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export default AuthProvider
