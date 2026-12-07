import type { ReactNode } from 'react'

interface AuthCardProps {
  title: string
  children: ReactNode
  // The "Don't have an account?" line under the form
  footer: ReactNode
}

// The centred card that the login and register screens share
export default function AuthCard({ title, children, footer }: AuthCardProps) {
  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-50 px-4 dark:bg-slate-900">
      <div className="w-full max-w-sm">
        <p className="mb-6 text-center text-2xl font-semibold text-indigo-600 dark:text-indigo-400">
          DocQA
        </p>
        <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-700 dark:bg-slate-800">
          <h1 className="mb-6 text-xl font-semibold text-slate-900 dark:text-slate-100">{title}</h1>
          {children}
        </div>
        <p className="mt-4 text-center text-sm text-slate-600 dark:text-slate-400">{footer}</p>
      </div>
    </main>
  )
}
