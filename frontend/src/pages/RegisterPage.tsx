import { useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import AuthInput from '../components/AuthInput'
import AuthLayout from '../components/AuthLayout'
import { useAuth } from '../context/useAuth'
import { getHomePathForRole } from '../services/authToken'
import './AuthPages.css'

function RegisterPage() {
  const { register } = useAuth()
  const navigate = useNavigate()
  const [fullName, setFullName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [errorMessage, setErrorMessage] = useState('')

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setErrorMessage('')

    if (!fullName.trim()) {
      setErrorMessage('Enter your full name.')
      return
    }

    if (!email.trim()) {
      setErrorMessage('Enter your email address.')
      return
    }

    setIsSubmitting(true)

    try {
      const user = await register({
        fullName: fullName.trim(),
        email: email.trim(),
        password,
      })
      navigate(getHomePathForRole(user.role), { replace: true })
    } catch (error) {
      setErrorMessage(
        error instanceof Error
          ? error.message
          : 'Registration could not be completed. Please try again.',
      )
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <AuthLayout
      eyebrow="GET STARTED"
      title="Create your account"
      description="A few details are all you need to get started with BankFlow."
      footer={
        <>
          Already have an account? <Link to="/login">Sign in</Link>
        </>
      }
    >
      <form className="auth-form" onSubmit={handleSubmit}>
        <AuthInput
          autoComplete="name"
          id="register-full-name"
          icon="user"
          label="Full name"
          name="fullName"
          onChange={(event) => {
            setFullName(event.target.value)
            setErrorMessage('')
          }}
          placeholder="Enter your full name"
          required
          type="text"
          value={fullName}
        />
        <AuthInput
          autoComplete="email"
          id="register-email"
          icon="mail"
          label="Email address"
          name="email"
          onChange={(event) => {
            setEmail(event.target.value)
            setErrorMessage('')
          }}
          placeholder="you@example.com"
          required
          type="email"
          value={email}
        />
        <AuthInput
          autoComplete="new-password"
          id="register-password"
          icon="lock"
          label="Password"
          name="password"
          onChange={(event) => {
            setPassword(event.target.value)
            setErrorMessage('')
          }}
          placeholder="Create a password"
          required
          type={showPassword ? 'text' : 'password'}
          value={password}
          trailing={
            <button
              aria-label={showPassword ? 'Hide password' : 'Show password'}
              className="auth-password-toggle"
              onClick={() => setShowPassword((visible) => !visible)}
              type="button"
            >
              <span className="auth-password-toggle__text">
                {showPassword ? 'Hide' : 'Show'}
              </span>
            </button>
          }
        />
        <p className="auth-form__hint">
          New accounts are created as Customers. Agent and Admin access is
          assigned by an administrator.
        </p>
        {errorMessage && (
          <div className="auth-error" role="alert">
            <span className="auth-error__mark">!</span>
            <span>{errorMessage}</span>
          </div>
        )}
        <button className="auth-submit" disabled={isSubmitting} type="submit">
          {isSubmitting ? (
            <>
              <span aria-hidden="true" className="auth-spinner" />
              Creating account…
            </>
          ) : (
            'Create customer account'
          )}
        </button>
      </form>
    </AuthLayout>
  )
}

export default RegisterPage
