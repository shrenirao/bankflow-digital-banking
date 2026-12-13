import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import DashboardHeader from '../components/DashboardHeader'
import Icon from '../components/Icon'
import OverviewCard from '../components/OverviewCard'
import ProductCard from '../components/ProductCard'
import RecentApplications from '../components/RecentApplications'
import Sidebar from '../components/Sidebar'
import SupportTickets from '../components/SupportTickets'
import { useAuth } from '../context/useAuth'
import useDashboard from '../context/useDashboard'
import './CustomerDashboard.css'

function CustomerDashboard() {
  const {
    applications,
    products,
    mockUnreadNotifications,
    productsLoading,
    productsError,
    applicationsLoading,
    applicationsError,
    applyingProductId,
    applicationFeedback,
    refreshProducts,
    refreshApplications,
    applyForProduct,
  } = useDashboard()
  const { logout } = useAuth()
  const navigate = useNavigate()
  const [activeSection, setActiveSection] = useState('dashboard')
  const [isSidebarOpen, setSidebarOpen] = useState(false)

  function handleLogout() {
    logout()
    navigate('/login', { replace: true })
  }

  const stats = useMemo(
    () => {
      const countsUnavailable =
        applications.length === 0 &&
        (applicationsLoading || applicationsError !== null)

      return [
        {
          label: 'Total applications',
          value: countsUnavailable ? null : applications.length,
          detail: 'Across all products',
          icon: 'total' as const,
          tone: 'navy' as const,
        },
        {
          label: 'Under review',
          value: countsUnavailable
            ? null
            : applications.filter((item) => item.status === 'Under review')
                .length,
          detail: 'We’re reviewing your details',
          icon: 'review' as const,
          tone: 'amber' as const,
        },
        {
          label: 'Approved',
          value: countsUnavailable
            ? null
            : applications.filter((item) => item.status === 'Approved').length,
          detail: 'Ready for your next step',
          icon: 'approved' as const,
          tone: 'green' as const,
        },
        {
          label: 'Pending documents',
          value: countsUnavailable
            ? null
            : applications.filter(
                (item) => item.status === 'Documents required',
              ).length,
          detail: 'Action may be needed',
          icon: 'pending' as const,
          tone: 'violet' as const,
        },
      ]
    },
    [applications, applicationsError, applicationsLoading],
  )

  return (
    <div className="dashboard-shell">
      <Sidebar
        activeSection={activeSection}
        isOpen={isSidebarOpen}
        mockUnreadNotifications={mockUnreadNotifications}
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
            {productsError && (
              <div className="dashboard-data-error" role="alert">
                <p>{productsError}</p>
                <button type="button" onClick={() => void refreshProducts()}>
                  Try again
                </button>
              </div>
            )}
            {productsLoading && products.length === 0 && (
              <p className="dashboard-data-message" role="status">
                Loading banking products…
              </p>
            )}
            {!productsLoading && !productsError && products.length === 0 && (
              <p className="dashboard-data-message">
                No banking products are available right now.
              </p>
            )}
            {products.length > 0 && (
              <div className="product-grid">
                {products.map((product) => (
                  <ProductCard
                    key={product.id}
                    product={product}
                    isApplying={applyingProductId === product.id}
                    isSubmitting={applyingProductId !== null}
                    onApply={(selectedProduct) =>
                      void applyForProduct(selectedProduct)
                    }
                  />
                ))}
              </div>
            )}
            {applicationFeedback && (
              <p
                className={`dashboard-feedback dashboard-feedback--${applicationFeedback.type}`}
                role={
                  applicationFeedback.type === 'error' ? 'alert' : 'status'
                }
              >
                {applicationFeedback.message}
              </p>
            )}
          </section>

          <RecentApplications
            applications={applications}
            isLoading={applicationsLoading}
            error={applicationsError}
            onRetry={() => void refreshApplications()}
          />

          <section className="dashboard-utilities" aria-label="More information">
            <article className="utility-card" id="documents">
              <span className="utility-card__icon utility-card__icon--violet">
                <Icon name="documents" size={18} />
              </span>
              <div>
                <h3>Documents</h3>
                <p>
                  {stats[3].value === null
                    ? 'Application counts are loading.'
                    : stats[3].value > 0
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
                  {mockUnreadNotifications > 0
                    ? `Mock data: ${mockUnreadNotifications} unread updates.`
                    : 'You’re all caught up.'}
                </p>
              </div>
              <span className="utility-card__count">
                {mockUnreadNotifications.toString().padStart(2, '0')}
              </span>
            </article>
          </section>

          <SupportTickets />

          <footer className="dashboard-footer">
            <span>© 2026 BankFlow</span>
            <span>Products and applications from your account · Notifications are mock data</span>
          </footer>
        </main>
      </div>
    </div>
  )
}

export default CustomerDashboard
