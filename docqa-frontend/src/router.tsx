import type { QueryClient } from '@tanstack/react-query'
import { Navigate, type createBrowserRouter, type RouteObject } from 'react-router'

import { setSessionExpiredHandler } from './lib/api'
import HomePage from './routes/HomePage'
import LoginPage from './routes/LoginPage'
import RequireAuth from './routes/RequireAuth'

export const routes: RouteObject[] = [
  { path: '/login', element: <LoginPage /> },
  {
    element: <RequireAuth />,
    children: [{ index: true, element: <HomePage /> }],
  },
  { path: '*', element: <Navigate to="/" replace /> },
]

type AppRouter = ReturnType<typeof createBrowserRouter>

export function handleSessionExpiry(router: AppRouter, queryClient: QueryClient): void {
  setSessionExpiredHandler(() => {
    queryClient.clear()
    void router.navigate('/login', { replace: true, state: { from: router.state.location } })
  })
}
