import { screen, waitFor } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

import { getTokens, saveTokens } from '../lib/tokens'
import { TOKENS, USER, fakeApi, json } from '../test/fakeApi'
import { renderApp } from '../test/renderApp'

const INVALID_TOKEN = { error: { code: 'INVALID_TOKEN', message: 'The token is invalid.' } }

function logIn() {
  saveTokens(TOKENS)
}

describe('routing', () => {
  it('sends a visitor without tokens to /login', async () => {
    const fetchMock = fakeApi({})

    const { router } = renderApp('/')

    expect(await screen.findByRole('heading', { name: 'Log in' })).toBeInTheDocument()
    expect(router.state.location.pathname).toBe('/login')
    // No token, so there was nothing to ask the API
    expect(fetchMock).not.toHaveBeenCalled()
  })

  it('shows the app to a user whose token is good', async () => {
    logIn()
    fakeApi({ 'GET /auth/me': () => json(200, USER) })

    renderApp('/')

    expect(await screen.findByText('ann@example.com')).toBeInTheDocument()
  })

  it('sends the user to /login when the session has expired', async () => {
    logIn()
    // Both the access token and the refresh token are rejected
    fakeApi({
      'GET /auth/me': () => json(401, INVALID_TOKEN),
      'POST /auth/refresh': () => json(401, INVALID_TOKEN),
    })

    const { router } = renderApp('/')

    await waitFor(() => expect(router.state.location.pathname).toBe('/login'))
    expect(getTokens()).toBeNull()
  })

  it('sends unknown paths to the app', async () => {
    fakeApi({})

    const { router } = renderApp('/no-such-page')

    // "*" -> "/" -> no tokens -> "/login"
    await waitFor(() => expect(router.state.location.pathname).toBe('/login'))
  })
})
