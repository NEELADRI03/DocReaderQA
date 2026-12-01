// Only place that calls fetch(). Places never call fetch themselves.

// T is a promise not a check. api<User>('/auth/me') tells Typescript
// what the JSON will look like, but notjing verifies it at runtime.

// auth: false for login, register and refresh. Those dont send a token.

import { getTokens, clearTokens, saveTokens, type TokenResponse } from './tokens'

export const API_BASE_URL = import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:8000/api/v1'

export interface FieldError {
  field: string
  message: string
}

export class ApiError extends Error {
  readonly status: number
  readonly code: string
  readonly details: FieldError[]

  constructor(status: number, code: string, message: string, details: FieldError[] = []) {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.code = code
    this.details = details
  }
}

export interface RequestOptions {
  method?: 'GET' | 'POST' | 'PATCH' | 'DELETE'
  body?: unknown
  auth?: boolean
  signal?: AbortSignal
}

let onSessionExpired: () => void = () => {}

export function setSessionExpiredHandler(handler: () => void): void {
  onSessionExpired = handler
}

export async function api<T>(path: string, options: RequestOptions = {}): Promise<T> {
  const auth = options.auth ?? true

  let response = await send(path, options, auth)

  if (response.status === 401 && auth) {
    if (await refreshTokens()) {
      response = await send(path, options, auth)
    }
    if (response.status === 401) {
      clearTokens()
      onSessionExpired()
    }
  }

  if (!response.ok) {
    throw await toApiError(response)
  }

  if (response.status === 204) {
    return undefined as T
  }

  return (await response.json()) as T
}
async function send(path: string, options: RequestOptions, auth: boolean): Promise<Response> {
  const headers = new Headers()

  if (options.body !== undefined) {
    headers.set('Content-Type', 'application/json')
  }

  const tokens = auth ? getTokens() : null

  if (tokens) {
    headers.set('Authorization', `Bearer ${tokens.access_token}`)
  }

  try {
    return await fetch(`${API_BASE_URL}${path}`, {
      method: options.method ?? 'GET',
      headers,
      body: options.body === undefined ? undefined : JSON.stringify(options.body),
      signal: options.signal,
    })
  } catch (error) {
    if (error instanceof DOMException && error.name === 'AbortError') {
      throw error
    }
    throw new ApiError(0, 'NETWORK_ERROR', 'Could not reach the server. Is the API running?')
  }
}

let refreshInFlight: Promise<boolean> | null = null

function refreshTokens(): Promise<boolean> {
  refreshInFlight ??= doRefresh().finally(() => {
    refreshInFlight = null
  })
  return refreshInFlight
}

async function doRefresh(): Promise<boolean> {
  const tokens = getTokens()

  if (!tokens) {
    return false
  }

  const response = await send(
    '/auth/refresh',
    {
      method: 'POST',
      body: {
        refresh_token: tokens.refresh_token,
      },
    },
    false,
  )

  if (!response.ok) {
    return false
  }

  saveTokens((await response.json()) as TokenResponse)
  return true
}

async function toApiError(response: Response): Promise<ApiError> {
  try {
    const { error } = (await response.json()) as {
      error: { code: string; message: string; details?: FieldError[] }
    }
    return new ApiError(response.status, error.code, error.message, error.details)
  } catch {
    // Not our envelope: a proxy error page, or an empty body
    return new ApiError(response.status, 'HTTP_ERROR', `Request failed (${response.status})`)
  }
}
