import { useQuery } from '@tanstack/react-query'

import { meQuery } from '../lib/auth'
import { getTokens } from '../lib/tokens'
import { Navigate, Outlet, useLocation } from 'react-router'

export default function RequireAuth() {
  const location = useLocation()
  const hasTokens = getTokens() !== null

  const me = useQuery({ ...meQuery, enabled: hasTokens })

  if (!hasTokens) {
    return <Navigate to="/login" replace state={{ from: location }} />
  }

  if (me.isPending) {
    return <p role="status">Loading...</p>
  }

  if (me.isError) {
    return (
      <div role="alert">
        <p>{me.error.message}</p>
        <button type="button" onClick={() => void me.refetch()}>
          Try Again
        </button>
      </div>
    )
  }
  return <Outlet />
}

// 911409808411
