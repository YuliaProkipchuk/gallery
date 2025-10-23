import type { SignUpErrors } from '@/types/types'

export function validateLogInData(email: string, password: string) {
  if (
    !email.trim() ||
    !email.includes('@') ||
    !password.trim() ||
    password.length < 4
  )
    return false

  return true
}

export function validateSignUpData(
  email: string,
  password: string,
  username: string,
  errors: SignUpErrors,
) {
  if (!email.trim() || !email.includes('@')) {
    errors.email = 'Email must contain @.'
  }
  if (!password.trim() || password.length < 6) {
    errors.password = 'Password must be at least 6 characters long.'
  }
  if (!username.trim() || username.length < 4) {
    errors.username = 'Username must be at least 4 characters long.'
  }
}
