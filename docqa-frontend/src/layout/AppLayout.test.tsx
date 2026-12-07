import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it } from 'vitest'

import { getTokens, saveTokens } from '../lib/tokens'
import { TOKENS, USER, fakeApi, json } from '../test/fakeApi'
import { renderApp } from '../test/renderApp'

beforeEach(() => {
  saveTokens(TOKENS)
})

describe('AppLayout', () => {
  it('shows the three panes with their empty states', async () => {
    fakeApi({ 'GET /auth/me': () => json(200, USER) })
    renderApp('/')

    const library = await screen.findByRole('region', { name: 'Library' })
    const chat = screen.getByRole('region', { name: 'Chat' })
    const viewer = screen.getByRole('region', { name: 'Viewer' })

    expect(within(library).getByText('No documents yet')).toBeInTheDocument()
    expect(within(chat).getByText('Ask questions about your PDFs')).toBeInTheDocument()
    expect(within(viewer).getByText('No page open')).toBeInTheDocument()
    // Nothing to ask about yet
    expect(within(chat).getByLabelText('Question')).toBeDisabled()
    expect(within(chat).getByRole('button', { name: 'Ask' })).toBeDisabled()
  })

  it('shows who is logged in', async () => {
    fakeApi({ 'GET /auth/me': () => json(200, USER) })
    renderApp('/')

    expect(await screen.findByText('ann@example.com')).toBeInTheDocument()
  })

  it('logs out: forgets the tokens and the cached user, and goes to /login', async () => {
    const user = userEvent.setup()
    const fetchMock = fakeApi({ 'GET /auth/me': () => json(200, USER) })
    const { router, queryClient } = renderApp('/')

    await user.click(await screen.findByRole('button', { name: 'Log out' }))

    await waitFor(() => expect(router.state.location.pathname).toBe('/login'))
    expect(getTokens()).toBeNull()
    expect(queryClient.getQueryCache().getAll()).toHaveLength(0)
    // Logging out made no API calls: /auth/me was fetched once, on the way in
    expect(fetchMock).toHaveBeenCalledOnce()
  })
})
