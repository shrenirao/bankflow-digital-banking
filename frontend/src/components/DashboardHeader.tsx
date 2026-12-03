import useDashboard from '../context/useDashboard'
import Icon from './Icon'
import './DashboardHeader.css'

interface DashboardHeaderProps {
  onMenuClick: () => void
}

function DashboardHeader({ onMenuClick }: DashboardHeaderProps) {
  const { customer, unreadNotifications } = useDashboard()
  const initials = customer.fullName
    .split(' ')
    .map((part) => part[0])
    .join('')

  return (
    <header className="dashboard-header">
      <button
        className="dashboard-header__menu"
        type="button"
        onClick={onMenuClick}
        aria-label="Open navigation menu"
      >
        <Icon name="menu" size={21} />
      </button>
      <div className="dashboard-header__welcome">
        <span className="dashboard-header__eyebrow">{customer.membership}</span>
        <h1>
          Good morning, {customer.firstName}
          <span className="dashboard-header__wave" aria-hidden="true">
            ✦
          </span>
        </h1>
      </div>
      <div className="dashboard-header__actions">
        <a
          className="dashboard-header__notification"
          href="#notifications"
          aria-label={`Notifications, ${unreadNotifications} unread`}
        >
          <Icon name="notifications" size={19} />
          {unreadNotifications > 0 && (
            <span className="dashboard-header__notification-dot" />
          )}
        </a>
        <span className="dashboard-header__divider" />
        <div className="dashboard-header__profile">
          <span className="dashboard-header__avatar" aria-hidden="true">
            {initials}
          </span>
          <span className="dashboard-header__profile-copy">
            <strong>{customer.fullName}</strong>
            <span>Personal customer</span>
          </span>
        </div>
      </div>
    </header>
  )
}

export default DashboardHeader
