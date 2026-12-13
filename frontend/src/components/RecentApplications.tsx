import { Link, useNavigate } from 'react-router-dom'
import type { RecentApplication } from '../services/dashboardData'
import ApplicationStatusBadge from './ApplicationStatusBadge'
import Icon from './Icon'
import './RecentApplications.css'

interface RecentApplicationsProps {
  applications: RecentApplication[]
  isLoading: boolean
  error: string | null
  onRetry: () => void
}

function RecentApplications({
  applications,
  isLoading,
  error,
  onRetry,
}: RecentApplicationsProps) {
  const navigate = useNavigate()

  return (
    <section className="applications-panel" id="applications">
      <div className="applications-panel__header">
        <div>
          <span className="section-eyebrow">TRACK YOUR PROGRESS</span>
          <h2>Recent applications</h2>
        </div>
        <a className="applications-panel__view-all" href="#applications">
          View all <Icon name="arrow-right" size={15} />
        </a>
      </div>
      {error && (
        <div className="dashboard-data-error" role="alert">
          <p>{error}</p>
          <button type="button" onClick={onRetry}>
            Try again
          </button>
        </div>
      )}
      {isLoading && (
        <p className="dashboard-data-message" role="status">
          {applications.length > 0
            ? 'Refreshing your applications…'
            : 'Loading your applications…'}
        </p>
      )}
      {!isLoading && !error && applications.length === 0 && (
        <p className="dashboard-data-message">
          You haven’t submitted any applications yet.
        </p>
      )}
      {applications.length > 0 && (
        <div className="applications-table-wrap">
        <table className="applications-table">
          <thead>
            <tr>
              <th scope="col">APPLICATION</th>
              <th scope="col">REFERENCE ID</th>
              <th scope="col">LAST UPDATED</th>
              <th scope="col">STATUS</th>
            </tr>
          </thead>
          <tbody>
            {applications.map((application) => (
              <tr
                key={application.id}
                className="applications-table__row"
                onClick={() =>
                  navigate(`/customer/applications/${application.id}`)
                }
              >
                <td>
                  <span className="applications-table__product-mark">
                    <Icon
                      name="applications"
                      size={16}
                    />
                  </span>
                  <span className="applications-table__product-name">
                    {application.name}
                  </span>
                </td>
                <td className="applications-table__reference">
                  <Link
                    className="applications-table__application-link"
                    to={`/customer/applications/${application.id}`}
                    onClick={(event) => event.stopPropagation()}
                  >
                    {application.reference}
                  </Link>
                </td>
                <td className="applications-table__updated">
                  <Icon name="calendar" size={14} />
                  {application.updated}
                </td>
                <td>
                  <ApplicationStatusBadge status={application.status} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        </div>
      )}
      {applications.length > 0 && (
        <div className="applications-mobile-list">
          {applications.map((application) => (
            <Link
              className="application-mobile-card"
              key={application.id}
              to={`/customer/applications/${application.id}`}
            >
              <div className="application-mobile-card__heading">
                <div>
                  <strong>{application.name}</strong>
                  <span>{application.reference}</span>
                </div>
                <ApplicationStatusBadge status={application.status} />
              </div>
              <div className="application-mobile-card__updated">
                <Icon name="calendar" size={14} />
                Updated {application.updated}
              </div>
            </Link>
          ))}
        </div>
      )}
    </section>
  )
}

export default RecentApplications
