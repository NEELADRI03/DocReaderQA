import { useMutation } from '@tanstack/react-query'
import type { FormEvent } from 'react'
import { Link, useLocation, useNavigate, type Location } from 'react-router'

import AuthCard from '../components/AuthCard'
import FormAlert from '../components/FormAlert'
import SubmitButton from '../components/SubmitButton'
import TextField from '../components/TextField'
import { login } from '../lib/auth'
import { useFormErrors } from '../lib/useFormErrors'
import { hasErrors, validateLogin, type LoginValues } from '../lib/validation'

export default function LoginPage() {
  const navigate = useNavigate()
  const location = useLocation()
  const { formRef, fieldErrors, formError, showErrors, showServerError, clearFieldError } =
    useFormErrors()

  const loginMutation = useMutation({
    mutationFn: ({ email, password }: LoginValues) => login(email, password),
    onSuccess: () => {
      // Back to the page RequireAuth or the API client sent us here from
      const from = (location.state as { from?: Location } | null)?.from
      navigate(from ?? '/', { replace: true })
    },
    // INVALID_CREDENTIALS shows above the form: the backend doesn't say which field was wrong
    onError: (error) => showServerError(error),
  })

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (loginMutation.isPending) return

    const form = new FormData(event.currentTarget)
    const values: LoginValues = {
      email: String(form.get('email')).trim(),
      password: String(form.get('password')),
    }
    const errors = validateLogin(values)
    showErrors(errors)
    if (!hasErrors(errors)) loginMutation.mutate(values)
  }

  return (
    <AuthCard
      title="Log in"
      footer={
        <>
          New to DocQA?{' '}
          <Link to="/register" className="font-medium text-indigo-600 hover:underline">
            Create an account
          </Link>
        </>
      }
    >
      {/* noValidate: our messages replace the browser's bubbles, so every check looks the same */}
      <form
        ref={formRef}
        noValidate
        onSubmit={onSubmit}
        onChange={clearFieldError}
        className="space-y-4"
      >
        <FormAlert message={formError} />
        <TextField
          label="Email"
          name="email"
          type="email"
          autoComplete="email"
          error={fieldErrors.email}
        />
        <TextField
          label="Password"
          name="password"
          type="password"
          autoComplete="current-password"
          error={fieldErrors.password}
        />
        <SubmitButton pending={loginMutation.isPending} pendingText="Logging in…">
          Log in
        </SubmitButton>
      </form>
    </AuthCard>
  )
}
