import { useQuery, useQueryClient } from '@tanstack/react-query'
import { Outlet, useNavigate } from 'react-router'

import { logout, meQuery } from '../lib/auth'

// The frame around every logged-in page: a header with the user and Log out, then the page
export default function AppLayout() {
  // Already in the cache: RequireAuth loaded it before rendering this
  const { data: user } = useQuery(meQuery)
  const queryClient = useQueryClient()
  const navigate = useNavigate()

  function onLogout() {
    logout()
    // Forget everything cached for this user, so the next person to log in can't see it
    queryClient.clear()
    navigate('/login', { replace: true })
  }

  return (
    <div className="flex h-screen flex-col bg-white text-slate-900 dark:bg-slate-900 dark:text-slate-100">
      <header className="flex items-center justify-between border-b border-slate-200 px-4 py-2 dark:border-slate-700">
        <span className="text-lg font-semibold text-indigo-600 dark:text-indigo-400">DocQA</span>
        <div className="flex items-center gap-3 text-sm">
          <span className="text-slate-600 dark:text-slate-300">{user?.email}</span>
          <button
            type="button"
            onClick={onLogout}
            className="rounded-md border border-slate-300 px-3 py-1 hover:bg-slate-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 dark:border-slate-600 dark:hover:bg-slate-800"
          >
            Log out
          </button>
        </div>
      </header>
      <Outlet />
    </div>
  )
}
