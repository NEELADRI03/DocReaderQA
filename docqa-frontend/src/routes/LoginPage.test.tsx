import { screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'

import { getTokens, saveTokens } from '../lib/tokens'
import { TOKENS, USER, bodyOf, fakeApi, json } from '../test/fakeApi'
import { renderApp } from '../test/renderApp'

describe('LoginPage', () => {
  it('checks the fields before calling the API', async () => {
    const user = userEvent.setup()
    const fetchMock = fakeApi({})
    renderApp('/login')

    await user.click(await screen.findByRole('button', { name: 'Log in' }))

    expect(screen.getByLabelText('Email')).toHaveAccessibleDescription('Enter your email address.')
    expect(screen.getByLabelText('Password')).toHaveAccessibleDescription('Enter your password.')
    expect(screen.getByLabelText('Email')).toHaveAttribute('aria-invalid', 'true')
    // Focus goes to the first field with a problem
    expect(screen.getByLabelText('Email')).toHaveFocus()
    expect(fetchMock).not.toHaveBeenCalled()
  })

  it('hides a field’s error once the user types in it', async () => {
    const user = userEvent.setup()
    fakeApi({})
    renderApp('/login')
    await user.click(await screen.findByRole('button', { name: 'Log in' }))

    await user.type(screen.getByLabelText('Email'), 'a')

    expect(screen.getByLabelText('Email')).not.toHaveAttribute('aria-invalid')
    // The other field keeps its error until the user types there
    expect(screen.getByLabelText('Password')).toHaveAttribute('aria-invalid', 'true')
  })

  it('shows the backend’s message for wrong credentials', async () => {
    const user = userEvent.setup()
    fakeApi({
      'POST /auth/login': () =>
        json(401, {
          error: { code: 'INVALID_CREDENTIALS', message: 'The email or password is incorrect.' },
        }),
    })
    const { router } = renderApp('/login')

    await user.type(await screen.findByLabelText('Email'), 'ann@example.com')
    await user.type(screen.getByLabelText('Password'), 'wrong password')
    await user.click(screen.getByRole('button', { name: 'Log in' }))

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'The email or password is incorrect.',
    )
    expect(router.state.location.pathname).toBe('/login')
    expect(getTokens()).toBeNull()
  })

  it('logs in and opens the app', async () => {
    const user = userEvent.setup()
    const fetchMock = fakeApi({
      'POST /auth/login': () => json(200, TOKENS),
      'GET /auth/me': () => json(200, USER),
    })
    const { router } = renderApp('/login')

    // Spaces around the email are trimmed before sending
    await user.type(await screen.findByLabelText('Email'), '  ann@example.com ')
    await user.type(screen.getByLabelText('Password'), 'correct horse')
    await user.click(screen.getByRole('button', { name: 'Log in' }))

    expect(await screen.findByRole('heading', { name: 'Library' })).toBeInTheDocument()
    expect(router.state.location.pathname).toBe('/')
    expect(getTokens()).toEqual({ access_token: 'a', refresh_token: 'r' })
    expect(bodyOf(fetchMock.mock.calls[0][1])).toEqual({
      email: 'ann@example.com',
      password: 'correct horse',
    })
  })

  it('reports when the API cannot be reached', async () => {
    const user = userEvent.setup()
    fakeApi({
      'POST /auth/login': () => {
        throw new TypeError('Failed to fetch')
      },
    })
    renderApp('/login')

    await user.type(await screen.findByLabelText('Email'), 'ann@example.com')
    await user.type(screen.getByLabelText('Password'), 'correct horse')
    await user.click(screen.getByRole('button', { name: 'Log in' }))

    expect(await screen.findByRole('alert')).toHaveTextContent('Could not reach the server.')
  })

  it('sends someone who is already logged in to the app', async () => {
    saveTokens(TOKENS)
    fakeApi({ 'GET /auth/me': () => json(200, USER) })

    const { router } = renderApp('/login')

    await waitFor(() => expect(router.state.location.pathname).toBe('/'))
  })
})
