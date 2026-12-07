import { useQuery } from '@tanstack/react-query'
import { Navigate, Outlet, useLocation } from 'react-router'

import { meQuery } from '../lib/auth'
import { getTokens } from '../lib/tokens'

export default function RequireAuth() {
  const location = useLocation()
  const hasTokens = getTokens() !== null

  const me = useQuery({ ...meQuery, enabled: hasTokens })

  if (!hasTokens) {
    return <Navigate to="/login" replace state={{ from: location }} />
  }

  if (me.isPending) {
    return (
      <p role="status" className="p-8 text-center text-slate-500">
        Loading…
      </p>
    )
  }
  if (me.isError) {
    // A 401 never gets here: the API client has already sent the user to /login
    return (
      <div role="alert" className="p-8 text-center">
        <p className="text-slate-700 dark:text-slate-200">{me.error.message}</p>
        <button
          type="button"
          onClick={() => void me.refetch()}
          className="mt-3 rounded-md border border-slate-300 px-3 py-1 text-sm hover:bg-slate-100"
        >
          Try again
        </button>
      </div>
    )
  }
  return <Outlet />
}
