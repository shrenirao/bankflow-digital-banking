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
}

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

  // JwtSecurityTokenHandler maps the ClaimTypes used by AuthService to these JWT claim names.
  const { nameid, unique_name: name, email, role, exp } = claims

  if (
    typeof nameid !== 'string' ||
    typeof name !== 'string' ||
    typeof email !== 'string' ||
    (role !== 'Customer' && role !== 'Agent' && role !== 'Admin') ||
    typeof exp !== 'number'
  ) {
    throw new Error('The authentication token is missing required user claims.')
  }

  if (exp <= Math.floor(Date.now() / 1000)) {
    throw new Error('The authentication token has expired. Please sign in again.')
  }

  return { id: nameid, name, email, role }
}
