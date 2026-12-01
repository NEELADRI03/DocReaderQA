import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { json } from '../test/fakeApi'
import { api, ApiError, API_BASE_URL, setSessionExpiredHandler } from './api'
import { getTokens, saveTokens, type TokenResponse } from './tokens'

const ME = '/auth/me'
const REFRESH = `${API_BASE_URL}/auth/refresh`

function tokens(access: string, refresh: string): TokenResponse {
  return { access_token: access, refresh_token: refresh, token_type: 'bearer', expires_in: 1800 }
}

const INVALID_TOKEN = { error: { code: 'INVALID_TOKEN', message: 'The access token is invalid.' } }
const USER = { id: '1', email: 'ann@example.com', created_at: '2026-11-25T10:00:00Z' }

// The fake API: answers each call from a function of (url, init)
const fetchMock = vi.fn<typeof fetch>()

function authHeader(call: number): string | null {
  const init = fetchMock.mock.calls[call][1]
  return new Headers(init?.headers).get('Authorization')
}

function refreshCalls(): number {
  return fetchMock.mock.calls.filter(([url]) => url === REFRESH).length
}

// test/setup.ts clears localStorage and restores fetch around every test
beforeEach(() => {
  fetchMock.mockReset()
  vi.stubGlobal('fetch', fetchMock)
})

afterEach(() => {
  setSessionExpiredHandler(() => {})
})

describe('api', () => {
  it('sends the access token as a Bearer header', async () => {
    saveTokens(tokens('access-1', 'refresh-1'))
    fetchMock.mockResolvedValueOnce(json(200, USER))

    await expect(api(ME)).resolves.toEqual(USER)

    expect(fetchMock.mock.calls[0][0]).toBe(`${API_BASE_URL}${ME}`)
    expect(authHeader(0)).toBe('Bearer access-1')
  })

  it('sends no token when auth is false', async () => {
    saveTokens(tokens('access-1', 'refresh-1'))
    fetchMock.mockResolvedValueOnce(json(200, {}))

    await api('/auth/login', { method: 'POST', body: {}, auth: false })

    expect(authHeader(0)).toBeNull()
  })

  it('refreshes once on a 401 and retries with the new token', async () => {
    saveTokens(tokens('expired', 'refresh-1'))
    fetchMock
      .mockResolvedValueOnce(json(401, INVALID_TOKEN))
      .mockResolvedValueOnce(json(200, tokens('access-2', 'refresh-2')))
      .mockResolvedValueOnce(json(200, USER))

    await expect(api(ME)).resolves.toEqual(USER)

    expect(JSON.parse(String(fetchMock.mock.calls[1][1]?.body))).toEqual({
      refresh_token: 'refresh-1',
    })
    expect(authHeader(2)).toBe('Bearer access-2')
    // tokens.ts stores snake_case keys
    expect(getTokens()).toEqual({ access_token: 'access-2', refresh_token: 'refresh-2' })
  })

  it('ends the session when the refresh token is rejected too', async () => {
    const expired = vi.fn()
    setSessionExpiredHandler(expired)
    saveTokens(tokens('expired', 'expired-too'))
    fetchMock
      .mockResolvedValueOnce(json(401, INVALID_TOKEN))
      .mockResolvedValueOnce(json(401, INVALID_TOKEN))

    const error = await api(ME).catch((e: unknown) => e)

    expect(error).toBeInstanceOf(ApiError)
    expect(error).toMatchObject({ status: 401, code: 'INVALID_TOKEN' })
    expect(getTokens()).toBeNull()
    expect(expired).toHaveBeenCalledOnce()
  })

  it('shares one refresh between calls that get a 401 at the same time', async () => {
    saveTokens(tokens('expired', 'refresh-1'))
    fetchMock.mockImplementation(async (url, init) => {
      if (url === REFRESH) return json(200, tokens('access-2', 'refresh-2'))
      const ok = new Headers(init?.headers).get('Authorization') === 'Bearer access-2'
      return ok ? json(200, USER) : json(401, INVALID_TOKEN)
    })

    await Promise.all([api(ME), api(ME), api(ME)])

    expect(refreshCalls()).toBe(1)
  })

  it('does not refresh when a public call such as login gets a 401', async () => {
    const expired = vi.fn()
    setSessionExpiredHandler(expired)
    fetchMock.mockResolvedValueOnce(
      json(401, { error: { code: 'INVALID_CREDENTIALS', message: 'Wrong email or password.' } }),
    )

    const call = api('/auth/login', { method: 'POST', body: {}, auth: false })

    await expect(call).rejects.toMatchObject({ status: 401, code: 'INVALID_CREDENTIALS' })
    expect(refreshCalls()).toBe(0)
    expect(expired).not.toHaveBeenCalled()
  })

  it('turns the error envelope into an ApiError with field details', async () => {
    const details = [{ field: 'password', message: 'String should have at least 8 characters' }]
    fetchMock.mockResolvedValueOnce(
      json(422, {
        error: { code: 'VALIDATION_ERROR', message: 'The request is not valid.', details },
      }),
    )

    const call = api('/auth/register', { method: 'POST', body: {}, auth: false })

    await expect(call).rejects.toMatchObject({ status: 422, code: 'VALIDATION_ERROR', details })
  })

  it('reports a network failure as NETWORK_ERROR', async () => {
    fetchMock.mockRejectedValueOnce(new TypeError('Failed to fetch'))

    await expect(api(ME)).rejects.toMatchObject({ status: 0, code: 'NETWORK_ERROR' })
  })
})
