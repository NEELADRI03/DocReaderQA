import { describe, expect, it } from 'vitest'

import { validateLogin, validateRegister } from './validation'

const GOOD = {
  email: 'ann@example.com',
  password: 'correct horse',
  confirmPassword: 'correct horse',
}

describe('validateLogin', () => {
  it('accepts an email and any non-empty password', () => {
    expect(validateLogin({ email: GOOD.email, password: 'x' })).toEqual({})
  })

  it('asks for both fields when they are empty', () => {
    expect(validateLogin({ email: '', password: '' })).toEqual({
      email: 'Enter your email address.',
      password: 'Enter your password.',
    })
  })

  it.each(['ann', 'ann@', 'ann@example', 'ann @example.com'])('rejects the email %j', (email) => {
    expect(validateLogin({ email, password: 'x' }).email).toBe(
      'Enter an email address like name@example.com.',
    )
  })
})

describe('validateRegister', () => {
  it('accepts good values', () => {
    expect(validateRegister(GOOD)).toEqual({})
  })

  it('needs at least 8 characters', () => {
    const errors = validateRegister({ ...GOOD, password: 'short12', confirmPassword: 'short12' })
    expect(errors).toEqual({ password: 'Use at least 8 characters.' })
  })

  it('allows exactly 8 and 128 characters, but not 129', () => {
    const ok8 = 'a'.repeat(8)
    const ok128 = 'a'.repeat(128)
    const tooLong = 'a'.repeat(129)
    expect(validateRegister({ ...GOOD, password: ok8, confirmPassword: ok8 })).toEqual({})
    expect(validateRegister({ ...GOOD, password: ok128, confirmPassword: ok128 })).toEqual({})
    expect(validateRegister({ ...GOOD, password: tooLong, confirmPassword: tooLong })).toEqual({
      password: 'Use at most 128 characters.',
    })
  })

  it('needs the confirmation to match', () => {
    expect(validateRegister({ ...GOOD, confirmPassword: 'something else' })).toEqual({
      confirmPassword: 'The passwords don’t match.',
    })
  })
})
