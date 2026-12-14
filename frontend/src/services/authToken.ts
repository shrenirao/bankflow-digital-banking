export type UserRole = 'Customer' | 'Agent' | 'Admin'

export interface AuthenticatedUser {
  id: string
  name: string
  email: string
  role: UserRole
}

interface JwtClaims {
  nameid?: unknown
  unique_name?: unknown
  email?: unknown
  role?: unknown
  exp?: unknown
  'http://schemas.xmlsoap.org/ws/2005/05/identity/claims/nameidentifier'?: unknown
  'http://schemas.xmlsoap.org/ws/2005/05/identity/claims/name'?: unknown
  'http://schemas.xmlsoap.org/ws/2005/05/identity/claims/emailaddress'?: unknown
  'http://schemas.microsoft.com/ws/2008/06/identity/claims/role'?: unknown
}

const nameIdentifierClaim =
  'http://schemas.xmlsoap.org/ws/2005/05/identity/claims/nameidentifier'
const nameClaim = 'http://schemas.xmlsoap.org/ws/2005/05/identity/claims/name'
const emailClaim =
  'http://schemas.xmlsoap.org/ws/2005/05/identity/claims/emailaddress'
const roleClaim =
  'http://schemas.microsoft.com/ws/2008/06/identity/claims/role'

const roleHomePaths: Record<UserRole, string> = {
  Customer: '/customer/dashboard',
  Agent: '/agent/dashboard',
  Admin: '/admin/dashboard',
}

export function getHomePathForRole(role: UserRole) {
  return roleHomePaths[role]
}

export function getAuthenticatedUser(token: string): AuthenticatedUser {
  const payloadSegment = token.split('.')[1]

  if (!payloadSegment) {
    throw new Error('The authentication response did not contain a valid JWT.')
  }

  const base64 = payloadSegment
    .replace(/-/g, '+')
    .replace(/_/g, '/')
    .padEnd(Math.ceil(payloadSegment.length / 4) * 4, '=')

  let claims: JwtClaims

  try {
    const bytes = Uint8Array.from(atob(base64), (character) =>
      character.charCodeAt(0),
    )
    claims = JSON.parse(new TextDecoder().decode(bytes)) as JwtClaims
  } catch {
    throw new Error('The authentication response contained an unreadable JWT.')
  }

  const nameid = claims.nameid ?? claims[nameIdentifierClaim]
  const name = claims.unique_name ?? claims[nameClaim]
  const email = claims.email ?? claims[emailClaim]
  const role = claims.role ?? claims[roleClaim]
  const { exp } = claims

  if (
    typeof nameid !== 'string' ||
    typeof name !== 'string' ||
    typeof email !== 'string' ||
    (role !== 'Customer' && role !== 'Agent' && role !== 'Admin') ||
    typeof exp !== 'number'
  ) {
    throw new Error(
      'The authentication token is missing or has invalid required user claims.',
    )
  }

  if (exp <= Math.floor(Date.now() / 1000)) {
    throw new Error('The authentication token has expired. Please sign in again.')
  }

  return { id: nameid, name, email, role }
}
