import { useMutation } from '@tanstack/react-query'
import type { FormEvent } from 'react'
import { Link, useNavigate } from 'react-router'

import AuthCard from '../components/AuthCard'
import FormAlert from '../components/FormAlert'
import SubmitButton from '../components/SubmitButton'
import TextField from '../components/TextField'
import { login, register } from '../lib/auth'
import { useFormErrors } from '../lib/useFormErrors'
import {
  hasErrors,
  PASSWORD_MIN_LENGTH,
  validateRegister,
  type RegisterValues,
} from '../lib/validation'

export default function RegisterPage() {
  const navigate = useNavigate()
  const { formRef, fieldErrors, formError, showErrors, showServerError, clearFieldError } =
    useFormErrors()

  const registerMutation = useMutation({
    // Register returns the user but no tokens, so log straight in with the same details
    mutationFn: async ({ email, password }: RegisterValues) => {
      await register(email, password)
      await login(email, password)
    },
    onSuccess: () => navigate('/', { replace: true }),
    onError: (error) => showServerError(error, { EMAIL_TAKEN: 'email' }),
  })

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (registerMutation.isPending) return

    const form = new FormData(event.currentTarget)
    const values: RegisterValues = {
      email: String(form.get('email')).trim(),
      password: String(form.get('password')),
      confirmPassword: String(form.get('confirmPassword')),
    }
    const errors = validateRegister(values)
    showErrors(errors)
    if (!hasErrors(errors)) registerMutation.mutate(values)
  }

  return (
    <AuthCard
      title="Create your account"
      footer={
        <>
          Already have an account?{' '}
          <Link to="/login" className="font-medium text-indigo-600 hover:underline">
            Log in
          </Link>
        </>
      }
    >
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
          // Tells password managers to offer a new, generated password
          autoComplete="new-password"
          hint={`At least ${PASSWORD_MIN_LENGTH} characters.`}
          error={fieldErrors.password}
        />
        <TextField
          label="Confirm password"
          name="confirmPassword"
          type="password"
          autoComplete="new-password"
          error={fieldErrors.confirmPassword}
        />
        <SubmitButton pending={registerMutation.isPending} pendingText="Creating account…">
          Create account
        </SubmitButton>
      </form>
    </AuthCard>
  )
}
