import { Navigate, Outlet } from 'react-router'

import { getTokens } from '../lib/tokens'

// Wraps /login and /register: someone already logged in goes straight to the app
export default function GuestOnly() {
  return getTokens() ? <Navigate to="/" replace /> : <Outlet />
}
