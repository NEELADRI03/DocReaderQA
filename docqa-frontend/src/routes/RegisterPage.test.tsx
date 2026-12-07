import { screen } from '@testing-library/react'
import userEvent, { type UserEvent } from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'

import { getTokens } from '../lib/tokens'
import { TOKENS, USER, bodyOf, fakeApi, json } from '../test/fakeApi'
import { renderApp } from '../test/renderApp'

async function fillIn(user: UserEvent, email: string, password: string, confirm = password) {
  await user.type(await screen.findByLabelText('Email'), email)
  await user.type(screen.getByLabelText('Password'), password)
  await user.type(screen.getByLabelText('Confirm password'), confirm)
  await user.click(screen.getByRole('button', { name: 'Create account' }))
}

describe('RegisterPage', () => {
  it('checks the password length and confirmation before calling the API', async () => {
    const user = userEvent.setup()
    const fetchMock = fakeApi({})
    renderApp('/register')

    await fillIn(user, 'ann@example.com', 'short', 'shorter')

    expect(screen.getByLabelText('Password')).toHaveAccessibleDescription(
      'Use at least 8 characters.',
    )
    expect(screen.getByLabelText('Confirm password')).toHaveAccessibleDescription(
      'The passwords don’t match.',
    )
    expect(fetchMock).not.toHaveBeenCalled()
  })

  it('shows the length rule as a hint before anything goes wrong', async () => {
    fakeApi({})
    renderApp('/register')

    expect(await screen.findByLabelText('Password')).toHaveAccessibleDescription(
      'At least 8 characters.',
    )
  })

  it('puts EMAIL_TAKEN under the email field', async () => {
    const user = userEvent.setup()
    fakeApi({
      'POST /auth/register': () =>
        json(409, {
          error: { code: 'EMAIL_TAKEN', message: 'An account with this email already exists.' },
        }),
    })
    renderApp('/register')

    await fillIn(user, 'ann@example.com', 'correct horse')

    const email = screen.getByLabelText('Email')
    expect(await screen.findByText('An account with this email already exists.')).toBeVisible()
    expect(email).toHaveAccessibleDescription('An account with this email already exists.')
    expect(email).toHaveFocus()
  })

  it('shows each field from a 422 under its input', async () => {
    const user = userEvent.setup()
    const details = [{ field: 'email', message: 'value is not a valid email address' }]
    fakeApi({
      'POST /auth/register': () =>
        json(422, {
          error: { code: 'VALIDATION_ERROR', message: 'The request is not valid.', details },
        }),
    })
    renderApp('/register')

    await fillIn(user, 'ann@example.co', 'correct horse')

    expect(await screen.findByText('value is not a valid email address')).toBeVisible()
    expect(screen.getByLabelText('Email')).toHaveAttribute('aria-invalid', 'true')
  })

  it('creates the account, logs in, and opens the app', async () => {
    const user = userEvent.setup()
    const fetchMock = fakeApi({
      'POST /auth/register': () => json(201, USER),
      'POST /auth/login': () => json(200, TOKENS),
      'GET /auth/me': () => json(200, USER),
    })
    const { router } = renderApp('/register')

    await fillIn(user, 'ann@example.com', 'correct horse')

    expect(await screen.findByRole('heading', { name: 'Library' })).toBeInTheDocument()
    expect(router.state.location.pathname).toBe('/')
    expect(getTokens()).not.toBeNull()
    const calls = fetchMock.mock.calls.map(([url, init]) => `${init?.method} ${String(url)}`)
    expect(calls.map((call) => call.split('/api/v1')[1])).toEqual([
      '/auth/register',
      '/auth/login',
      '/auth/me',
    ])
    // The confirmation stays in the browser
    expect(bodyOf(fetchMock.mock.calls[0][1])).toEqual({
      email: 'ann@example.com',
      password: 'correct horse',
    })
  })
})
