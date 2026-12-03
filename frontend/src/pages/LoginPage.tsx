import { useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import AuthInput from '../components/AuthInput'
import AuthLayout from '../components/AuthLayout'
import { useAuth } from '../context/useAuth'
import { getHomePathForRole } from '../services/authToken'
import './AuthPages.css'

function LoginPage() {
  const { login } = useAuth()
  const navigate = useNavigate()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [errorMessage, setErrorMessage] = useState('')

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setErrorMessage('')

    if (!email.trim()) {
      setErrorMessage('Enter your email address.')
      return
    }

    setIsSubmitting(true)

    try {
      const user = await login({ email: email.trim(), password })
      navigate(getHomePathForRole(user.role), { replace: true })
    } catch (error) {
      setErrorMessage(
        error instanceof Error
          ? error.message
          : 'Sign in could not be completed. Please try again.',
      )
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <AuthLayout
      eyebrow="WELCOME BACK"
      title="Sign in to BankFlow"
      description="Access your applications and banking workspace."
      footer={
        <>
          New to BankFlow? <Link to="/register">Create an account</Link>
        </>
      }
    >
      <form className="auth-form" onSubmit={handleSubmit}>
        <AuthInput
          autoComplete="email"
          id="login-email"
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
          autoComplete="current-password"
          id="login-password"
          icon="lock"
          label="Password"
          name="password"
          onChange={(event) => {
            setPassword(event.target.value)
            setErrorMessage('')
          }}
          placeholder="Enter your password"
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
        <div className="auth-form__options">
          <span>Sign in securely to continue.</span>
        </div>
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
              Signing in…
            </>
          ) : (
            'Sign in'
          )}
        </button>
      </form>
      <div className="auth-form__demo-note">
        <strong>Demo milestone.</strong>
        <span>
          Use a customer account registered with your BankFlow backend.
        </span>
      </div>
    </AuthLayout>
  )
}

export default LoginPage
