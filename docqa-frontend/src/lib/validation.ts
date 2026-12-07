// Same limits as RegisterRequest in docqa-backend/app/schemas/auth.py
export const PASSWORD_MIN_LENGTH = 8
export const PASSWORD_MAX_LENGTH = 128

// Deliberately loose: something@something.something. The backend's EmailStr has the final say.
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

// One message per field, keyed by the input's name
export type FieldErrors = Partial<Record<string, string>>

export interface LoginValues {
  email: string
  password: string
}

export interface RegisterValues extends LoginValues {
  confirmPassword: string
}

function emailError(email: string): string | undefined {
  if (email === '') return 'Enter your email address.'
  if (!EMAIL_PATTERN.test(email)) return 'Enter an email address like name@example.com.'
  return undefined
}

export function validateLogin({ email, password }: LoginValues): FieldErrors {
  return withoutEmpty({
    email: emailError(email),
    // No length rules here: they're for choosing a password, and the backend rejects a wrong one
    password: password === '' ? 'Enter your password.' : undefined,
  })
}

export function validateRegister({
  email,
  password,
  confirmPassword,
}: RegisterValues): FieldErrors {
  let passwordError: string | undefined
  if (password.length < PASSWORD_MIN_LENGTH) {
    passwordError = `Use at least ${PASSWORD_MIN_LENGTH} characters.`
  } else if (password.length > PASSWORD_MAX_LENGTH) {
    passwordError = `Use at most ${PASSWORD_MAX_LENGTH} characters.`
  }
  return withoutEmpty({
    email: emailError(email),
    password: passwordError,
    confirmPassword: confirmPassword === password ? undefined : 'The passwords don’t match.',
  })
}

export function hasErrors(errors: FieldErrors): boolean {
  return Object.keys(errors).length > 0
}

function withoutEmpty(errors: FieldErrors): FieldErrors {
  return Object.fromEntries(Object.entries(errors).filter(([, message]) => message !== undefined))
}
