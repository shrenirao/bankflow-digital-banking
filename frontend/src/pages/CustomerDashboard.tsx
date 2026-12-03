import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import DashboardHeader from '../components/DashboardHeader'
import Icon from '../components/Icon'
import OverviewCard from '../components/OverviewCard'
import ProductCard from '../components/ProductCard'
import RecentApplications from '../components/RecentApplications'
import Sidebar from '../components/Sidebar'
import { useAuth } from '../context/useAuth'
import useDashboard from '../context/useDashboard'
import './CustomerDashboard.css'

function CustomerDashboard() {
  const { applications, products, unreadNotifications } = useDashboard()
  const { logout } = useAuth()
  const navigate = useNavigate()
  const [activeSection, setActiveSection] = useState('dashboard')
  const [isSidebarOpen, setSidebarOpen] = useState(false)

  function handleLogout() {
    logout()
    navigate('/login', { replace: true })
  }

  const stats = useMemo(
    () => [
      {
        label: 'Total applications',
        value: applications.length,
        detail: 'Across all products',
        icon: 'total' as const,
        tone: 'navy' as const,
      },
      {
        label: 'Under review',
        value: applications.filter((item) => item.status === 'Under review')
          .length,
        detail: 'We’re reviewing your details',
        icon: 'review' as const,
        tone: 'amber' as const,
      },
      {
        label: 'Approved',
        value: applications.filter((item) => item.status === 'Approved').length,
        detail: 'Ready for your next step',
        icon: 'approved' as const,
        tone: 'green' as const,
      },
      {
        label: 'Pending documents',
        value: applications.filter(
          (item) => item.status === 'Documents required',
        ).length,
        detail: 'Action may be needed',
        icon: 'pending' as const,
        tone: 'violet' as const,
      },
    ],
    [applications],
  )

  return (
    <div className="dashboard-shell">
      <Sidebar
        activeSection={activeSection}
        isOpen={isSidebarOpen}
        onNavigate={setActiveSection}
        onClose={() => setSidebarOpen(false)}
        onLogout={handleLogout}
      />
      {isSidebarOpen && (
        <button
          aria-label="Close navigation menu"
          className="dashboard-shell__backdrop"
          type="button"
          onClick={() => setSidebarOpen(false)}
        />
      )}
      <div className="dashboard-shell__main">
        <DashboardHeader onMenuClick={() => setSidebarOpen(true)} />
        <main className="dashboard-content" id="dashboard">
          <section className="dashboard-intro">
            <div>
              <span className="dashboard-intro__eyebrow">
                YOUR FINANCIAL OVERVIEW
              </span>
              <h2>Your banking, at a glance.</h2>
              <p>
                Keep track of your applications and find the right product for
                what’s next.
              </p>
            </div>
            <a
              className="dashboard-intro__action"
              href="#products"
              onClick={() => setActiveSection('products')}
            >
              Explore products <Icon name="arrow-right" size={16} />
            </a>
          </section>

          <section aria-label="Application overview" className="dashboard-stats">
            {stats.map((stat) => (
              <OverviewCard key={stat.label} {...stat} />
            ))}
          </section>

          <section className="dashboard-section" id="products">
            <div className="dashboard-section__heading">
              <div>
                <span className="section-eyebrow">MADE FOR YOUR NEXT MOVE</span>
                <h2>Explore banking products</h2>
              </div>
              <span className="dashboard-section__note">
                Simple options. Clear next steps.
              </span>
            </div>
            <div className="product-grid">
              {products.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          </section>

          <RecentApplications applications={applications} />

          <section className="dashboard-utilities" aria-label="More information">
            <article className="utility-card" id="documents">
              <span className="utility-card__icon utility-card__icon--violet">
                <Icon name="documents" size={18} />
              </span>
              <div>
                <h3>Documents</h3>
                <p>
                  {stats[3].value > 0
                    ? `${stats[3].value} application needs a document.`
                    : 'No documents are waiting for you.'}
                </p>
              </div>
              <a href="#applications" aria-label="View application documents">
                <Icon name="arrow-right" size={16} />
              </a>
            </article>
            <article className="utility-card" id="notifications">
              <span className="utility-card__icon utility-card__icon--amber">
                <Icon name="notifications" size={18} />
              </span>
              <div>
                <h3>Notifications</h3>
                <p>
                  {unreadNotifications > 0
                    ? `You have ${unreadNotifications} unread updates.`
                    : 'You’re all caught up.'}
                </p>
              </div>
              <span className="utility-card__count">
                {unreadNotifications.toString().padStart(2, '0')}
              </span>
            </article>
            <article className="utility-card" id="support">
              <span className="utility-card__icon utility-card__icon--green">
                <Icon name="support" size={18} />
              </span>
              <div>
                <h3>Need support?</h3>
                <p>Help with your account is just around the corner.</p>
              </div>
              <span className="utility-card__availability">Here to help</span>
            </article>
          </section>

          <footer className="dashboard-footer">
            <span>© 2026 BankFlow</span>
            <span>Demo dashboard · Sample data</span>
          </footer>
        </main>
      </div>
    </div>
  )
}

export default CustomerDashboard
