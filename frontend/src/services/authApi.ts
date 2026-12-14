export interface RegisterRequest {
  fullName: string
  email: string
  password: string
}

export interface LoginRequest {
  email: string
  password: string
}

export interface AuthResponse {
  message: string
  token: string
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null
}

const apiBaseUrl = (
  import.meta.env.VITE_API_BASE_URL?.trim() || '/api'
).replace(/\/+$/, '')

async function postAuthRequest(
  action: 'login' | 'register',
  body: LoginRequest | RegisterRequest,
): Promise<AuthResponse> {
  let response: Response

  try {
    response = await fetch(`${apiBaseUrl}/Auth/${action}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    })
  } catch (error) {
    if (error instanceof TypeError) {
      throw new Error(
        'Could not reach the BankFlow API. Check that the backend is running and the API URL is configured.',
      )
    }

    throw error
  }

  const responseText = await response.text()
  let payload: unknown

  if (
    response.status === 500 &&
    !responseText.trim() &&
    apiBaseUrl.startsWith('/')
  ) {
    throw new Error(
      'Could not reach the BankFlow API. Check that the backend is running and the Vite proxy target is correct.',
    )
  }

  if (
    !response.ok &&
    /(?:http proxy error|ECONNREFUSED|ECONNRESET)/i.test(responseText)
  ) {
    throw new Error(
      'Could not reach the BankFlow API. Check that the backend is running at the configured proxy target.',
    )
  }

  try {
    payload = responseText ? JSON.parse(responseText) : null
  } catch {
    if (response.ok) {
      throw new Error('The BankFlow API returned an invalid response.')
    }

    throw new Error(`The BankFlow API returned HTTP ${response.status}.`)
  }

  if (!response.ok) {
    const errorPayload = isRecord(payload) ? payload : {}
    const message =
      errorPayload.message ?? errorPayload.title ?? errorPayload.detail

    throw new Error(
      typeof message === 'string' && message.trim()
        ? message
        : `The BankFlow API returned HTTP ${response.status}.`,
    )
  }

  if (!isRecord(payload) || typeof payload.token !== 'string') {
    throw new Error('The BankFlow API response did not include a JWT token.')
  }

  if (typeof payload.message !== 'string') {
    throw new Error('The BankFlow API response did not include a message.')
  }

  return { message: payload.message, token: payload.token }
}

export function loginWithApi(request: LoginRequest) {
  return postAuthRequest('login', request)
}

export function registerWithApi(request: RegisterRequest) {
  return postAuthRequest('register', request)
}
