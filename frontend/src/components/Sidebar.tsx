import Icon, { type IconName } from './Icon'
import './Sidebar.css'

interface SidebarProps {
  activeSection: string
  isOpen: boolean
  mockUnreadNotifications: number
  onNavigate: (section: string) => void
  onClose: () => void
  onLogout: () => void
}

const navigationItems: { label: string; href: string; icon: IconName }[] = [
  { label: 'Dashboard', href: '#dashboard', icon: 'dashboard' },
  { label: 'Banking Products', href: '#products', icon: 'products' },
  { label: 'My Applications', href: '#applications', icon: 'applications' },
  { label: 'Documents', href: '#documents', icon: 'documents' },
  { label: 'Notifications', href: '#notifications', icon: 'notifications' },
  { label: 'Support', href: '#support', icon: 'support' },
]

function Sidebar({
  activeSection,
  isOpen,
  mockUnreadNotifications,
  onNavigate,
  onClose,
  onLogout,
}: SidebarProps) {
  return (
    <aside className={`sidebar${isOpen ? ' sidebar--open' : ''}`}>
      <a
        className="sidebar__brand"
        href="#dashboard"
        onClick={() => onNavigate('dashboard')}
        aria-label="BankFlow dashboard"
      >
        <span className="sidebar__brand-mark" aria-hidden="true">
          bf
        </span>
        <span className="sidebar__brand-name">bankflow</span>
      </a>

      <div className="sidebar__section-label">YOUR SPACE</div>
      <nav className="sidebar__nav" aria-label="Main navigation">
        {navigationItems.map((item) => {
          const section = item.href.slice(1)

          return (
            <a
              className={`sidebar__link${activeSection === section ? ' sidebar__link--active' : ''}`}
              href={item.href}
              key={section}
              aria-current={activeSection === section ? 'page' : undefined}
              onClick={() => {
                onNavigate(section)
                onClose()
              }}
            >
              <Icon name={item.icon} size={19} />
              <span>{item.label}</span>
              {section === 'notifications' && (
                <span className="sidebar__notification-count">
                  {mockUnreadNotifications}
                </span>
              )}
            </a>
          )
        })}
      </nav>

      <div className="sidebar__bottom">
        <div className="sidebar__help-card">
          <span className="sidebar__help-icon">
            <Icon name="sparkle" size={18} />
          </span>
          <p>Need a hand?</p>
          <span>Our support team is here for you.</span>
          <a
            href="#support"
            onClick={() => {
              onNavigate('support')
              onClose()
            }}
          >
            Visit support <Icon name="arrow-right" size={14} />
          </a>
        </div>
        <button
          className="sidebar__logout"
          type="button"
          onClick={onLogout}
        >
          <Icon name="logout" size={19} />
          <span>Logout</span>
        </button>
        <p className="sidebar__version">BANKFLOW · CUSTOMER PORTAL</p>
      </div>
    </aside>
  )
}

export default Sidebar
