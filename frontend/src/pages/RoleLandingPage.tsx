import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/useAuth'
import type { UserRole } from '../services/authToken'
import Icon from '../components/Icon'
import './RoleLandingPage.css'

interface RoleLandingPageProps {
  role: Extract<UserRole, 'Agent' | 'Admin'>
}

function RoleLandingPage({ role }: RoleLandingPageProps) {
  const { user, logout } = useAuth()
  const navigate = useNavigate()

  function handleLogout() {
    logout()
    navigate('/login', { replace: true })
  }

  return (
    <main className="role-page">
      <header className="role-page__header">
        <Link className="role-page__brand" to="/">
          <span className="role-page__brand-mark">bf</span>
          bankflow
        </Link>
        <div className="role-page__user">
          <span>{user?.name}</span>
          <button type="button" onClick={handleLogout}>
            <Icon name="logout" size={16} />
            Sign out
          </button>
        </div>
      </header>
      <section className="role-page__content">
        <span className="role-page__icon">
          <Icon name={role === 'Agent' ? 'support' : 'dashboard'} size={25} />
        </span>
        <span className="role-page__eyebrow">{role.toUpperCase()} WORKSPACE</span>
        <h1>Welcome, {user?.name}</h1>
        <p>
          You’re signed in with the {role} role. This workspace will be
          available in a future BankFlow milestone.
        </p>
        <span className="role-page__notice">
          <Icon name="approved" size={16} />
          Your access is based on your authenticated account.
        </span>
      </section>
    </main>
  )
}

export default RoleLandingPage
