import { vi } from 'vitest'

import { API_BASE_URL } from '../lib/api'
import type { User } from '../lib/auth'
import type { TokenResponse } from '../lib/tokens'

export const USER: User = { id: '1', email: 'ann@example.com', created_at: '2026-11-25T10:00:00Z' }
export const TOKENS: TokenResponse = {
  access_token: 'a',
  refresh_token: 'r',
  token_type: 'bearer',
  expires_in: 1800,
}

export function json(status: number, body: unknown): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json' },
  })
}

type Handler = (init: RequestInit | undefined) => Response

// Replaces fetch with a fake API. Keys look like "POST /auth/login".
// A call with no handler fails the test, so nothing reaches a real server by accident.
export function fakeApi(handlers: Record<string, Handler>) {
  const fetchMock = vi.fn<typeof fetch>(async (input, init) => {
    const path = String(input).slice(API_BASE_URL.length)
    const key = `${init?.method ?? 'GET'} ${path}`
    const handler = handlers[key]
    if (!handler) throw new Error(`Unexpected API call: ${key}`)
    return handler(init)
  })
  vi.stubGlobal('fetch', fetchMock)
  return fetchMock
}

// The JSON body a fake handler received
export function bodyOf(init: RequestInit | undefined): unknown {
  return JSON.parse(String(init?.body))
}
