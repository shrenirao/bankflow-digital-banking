import type { ApplicationStatus } from '../services/dashboardData'
import './ApplicationStatusBadge.css'

interface ApplicationStatusBadgeProps {
  status: ApplicationStatus
  isCurrent?: boolean
}

function ApplicationStatusBadge({
  status,
  isCurrent = false,
}: ApplicationStatusBadgeProps) {
  const statusClass = status.toLowerCase().replace(/ /g, '-')

  return (
    <span
      className={`status-pill status-pill--${statusClass}${isCurrent ? ' status-pill--current' : ''}`}
    >
      <span aria-hidden="true" />
      {status}
    </span>
  )
}

export default ApplicationStatusBadge
