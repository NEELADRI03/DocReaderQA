import { useState, type FormEvent } from 'react'
import { useLocation, useNavigate, type Location } from 'react-router'

import { ApiError } from '../lib/api'
import { login } from '../lib/auth'

export default function LoginPage() {
  const navigate = useNavigate()
  const location = useLocation()

  const [error, setError] = useState<string | null>(null)

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = new FormData(event.currentTarget)

    try {
      await login(String(form.get('email')), String(form.get('password')))

      const from = (location.state as { from?: Location } | null)?.from
      navigate(from ?? '/', { replace: true })
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Something went wrong')
    }
  }

  return (
    <form onSubmit={onSubmit}>
      <h1>Log in</h1>
      <label>
        Email <input name="email" type="email" required autoComplete="email" />
      </label>
      <label>
        Password <input name="password" type="password" required autoComplete="current-password" />
      </label>
      <button type="submit">Log in</button>
      {error && <p role="alert">{error}</p>}
    </form>
  )
}
