import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import Icon from './Icon'
import './AuthLayout.css'

interface AuthLayoutProps {
  eyebrow: string
  title: string
  description: string
  footer: ReactNode
  children: ReactNode
}

function AuthLayout({
  eyebrow,
  title,
  description,
  footer,
  children,
}: AuthLayoutProps) {
  return (
    <div className="auth-page">
      <aside className="auth-showcase">
        <Link className="auth-brand" to="/login" aria-label="BankFlow home">
          <span className="auth-brand__mark">bf</span>
          <span>bankflow</span>
        </Link>
        <div className="auth-showcase__copy">
          <span className="auth-showcase__eyebrow">
            BANKING FOR WHAT’S NEXT
          </span>
          <h2>
            Make room for
            <br />
            what matters.
          </h2>
          <p>
            A clearer view of your finances starts with a simpler banking
            experience.
          </p>
        </div>
        <div className="auth-showcase__card">
          <span className="auth-showcase__card-icon">
            <Icon name="sparkle" size={18} />
          </span>
          <div>
            <strong>Your goals. Your pace.</strong>
            <span>Explore products and keep every next step in view.</span>
          </div>
          <Icon name="arrow-right" size={17} />
        </div>
        <div className="auth-showcase__secure">
          <Icon name="approved" size={16} />
          <span>Secure access to your banking workspace</span>
        </div>
        <div className="auth-showcase__decoration auth-showcase__decoration--one" />
        <div className="auth-showcase__decoration auth-showcase__decoration--two" />
      </aside>

      <main className="auth-main">
        <div className="auth-main__inner">
          <Link className="auth-brand auth-brand--mobile" to="/login">
            <span className="auth-brand__mark">bf</span>
            <span>bankflow</span>
          </Link>
          <div className="auth-form-heading">
            <span className="auth-form-heading__eyebrow">{eyebrow}</span>
            <h1>{title}</h1>
            <p>{description}</p>
          </div>
          {children}
          <div className="auth-main__footer">{footer}</div>
          <p className="auth-main__copyright">© 2026 BankFlow · Demo portal</p>
        </div>
      </main>
    </div>
  )
}

export default AuthLayout
