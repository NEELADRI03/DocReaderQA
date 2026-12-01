const STORAGE_KEY = 'docqa.tokens'

export interface Tokens {
  access_token: string
  refresh_token: string
}

export interface TokenResponse {
  access_token: string
  refresh_token: string
  token_type: 'bearer'
  expires_in: number
}

export function getTokens(): Tokens | null {
  const raw = localStorage.getItem(STORAGE_KEY)

  if (raw === null) {
    return null
  }

  try {
    return JSON.parse(raw) as Tokens
  } catch {
    // Got edited. Treat it as logged out
    return null
  }
}

export function saveTokens(response: TokenResponse): void {
  const tokens = {
    access_token: response.access_token,
    refresh_token: response.refresh_token,
  }

  localStorage.setItem(STORAGE_KEY, JSON.stringify(tokens))
}

export function clearTokens(): void {
  localStorage.removeItem(STORAGE_KEY)
}
