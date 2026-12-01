import { queryOptions } from '@tanstack/react-query'

import { api } from './api'
import { clearTokens, saveTokens, type TokenResponse } from './tokens'

// GET /auth/me and POST /auth/register return this (UserRead in the backend).
export interface User {
  id: string
  email: string
  created_at: string
}

export async function login(email: string, password: string): Promise<void> {
  const tokens = await api<TokenResponse>('/auth/login', {
    method: 'POST',
    body: { email, password },
    auth: false,
  })
  saveTokens(tokens)
}

export function register(email: string, password: string): Promise<User> {
  return api<User>('/auth/register', {
    method: 'POST',
    body: { email, password },
    auth: false,
  })
}

export function logout(): void {
  clearTokens()
}

export const meQuery = queryOptions({
  queryKey: ['auth', 'me'],
  queryFn: ({ signal }) => api<User>('/auth/me', { signal }),
  staleTime: Infinity,
})
