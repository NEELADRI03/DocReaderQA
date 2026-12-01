import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { render } from '@testing-library/react'
import { createMemoryRouter } from 'react-router'
import { RouterProvider } from 'react-router/dom'

import { handleSessionExpiry, routes } from '../router'

// Mounts the whole app at `path`, with the real routes, in a memory router
export function renderApp(path: string) {
  // A fresh cache per test, and no retries, so failures show at once
  const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } })
  const router = createMemoryRouter(routes, { initialEntries: [path] })
  handleSessionExpiry(router, queryClient)

  render(
    <QueryClientProvider client={queryClient}>
      <RouterProvider router={router} />
    </QueryClientProvider>,
  )
  return { router, queryClient }
}
