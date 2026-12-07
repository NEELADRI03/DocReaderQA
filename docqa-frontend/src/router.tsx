import type { QueryClient } from '@tanstack/react-query'
import { Navigate, type createBrowserRouter, type RouteObject } from 'react-router'

import { setSessionExpiredHandler } from './lib/api'

import LoginPage from './routes/LoginPage'
import RequireAuth from './routes/RequireAuth'
import GuestOnly from './routes/GuestOnly'
import RegisterPage from './routes/RegisterPage'
import AppLayout from './layout/AppLayout'
import WorkspacePage from './routes/WorkspacePage'

export const routes: RouteObject[] = [
  {
    element: <GuestOnly />,
    children: [
      { path: '/login', element: <LoginPage /> },
      { path: '/register', element: <RegisterPage /> },
    ],
  },
  {
    element: <RequireAuth />,
    children: [
      {
        element: <AppLayout />,
        children: [{ index: true, element: <WorkspacePage /> }],
      },
    ],
  },

  // { path: '/login', element: <LoginPage /> },
  // {
  //   element: <RequireAuth />,
  //   children: [{ index: true, element: <HomePage /> }],
  // },
  { path: '*', element: <Navigate to="/" replace /> },
]

type AppRouter = ReturnType<typeof createBrowserRouter>

export function handleSessionExpiry(router: AppRouter, queryClient: QueryClient): void {
  setSessionExpiredHandler(() => {
    queryClient.clear()
    void router.navigate('/login', { replace: true, state: { from: router.state.location } })
  })
}
