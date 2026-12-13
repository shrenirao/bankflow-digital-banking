import { useAuth } from '../context/useAuth'
import useDashboard from '../context/useDashboard'
import Icon from './Icon'
import './DashboardHeader.css'

interface DashboardHeaderProps {
  onMenuClick: () => void
}

function DashboardHeader({ onMenuClick }: DashboardHeaderProps) {
  const { mockUnreadNotifications } = useDashboard()
  const { user } = useAuth()
  const customerName = user?.name ?? 'Customer'
  const firstName = customerName.split(' ')[0]
  const initials = customerName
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
        <span className="dashboard-header__eyebrow">Personal banking</span>
        <h1>
          Good morning, {firstName}
          <span className="dashboard-header__wave" aria-hidden="true">
            ✦
          </span>
        </h1>
      </div>
      <div className="dashboard-header__actions">
        <a
          className="dashboard-header__notification"
          href="#notifications"
          aria-label={`Notifications, ${mockUnreadNotifications} unread (mock data)`}
        >
          <Icon name="notifications" size={19} />
          {mockUnreadNotifications > 0 && (
            <span className="dashboard-header__notification-dot" />
          )}
        </a>
        <span className="dashboard-header__divider" />
        <div className="dashboard-header__profile">
          <span className="dashboard-header__avatar" aria-hidden="true">
            {initials}
          </span>
          <span className="dashboard-header__profile-copy">
            <strong>{customerName}</strong>
            <span>Personal customer</span>
          </span>
        </div>
      </div>
    </header>
  )
}

export default DashboardHeader
