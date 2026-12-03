import type { RecentApplication } from '../services/dashboardData'
import Icon from './Icon'
import './RecentApplications.css'

interface RecentApplicationsProps {
  applications: RecentApplication[]
}

function RecentApplications({ applications }: RecentApplicationsProps) {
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
              <tr key={application.id}>
                <td>
                  <span className="applications-table__product-mark">
                    <Icon
                      name={
                        application.name === 'Savings Account'
                          ? 'savings'
                          : 'loan'
                      }
                      size={16}
                    />
                  </span>
                  <span className="applications-table__product-name">
                    {application.name}
                  </span>
                </td>
                <td className="applications-table__reference">
                  {application.reference}
                </td>
                <td className="applications-table__updated">
                  <Icon name="calendar" size={14} />
                  {application.updated}
                </td>
                <td>
                  <span
                    className={`status-pill status-pill--${application.status
                      .toLowerCase()
                      .replace(/ /g, '-')}`}
                  >
                    <span />
                    {application.status}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="applications-mobile-list">
        {applications.map((application) => (
          <article className="application-mobile-card" key={application.id}>
            <div className="application-mobile-card__heading">
              <div>
                <strong>{application.name}</strong>
                <span>{application.reference}</span>
              </div>
              <span
                className={`status-pill status-pill--${application.status
                  .toLowerCase()
                  .replace(/ /g, '-')}`}
              >
                <span />
                {application.status}
              </span>
            </div>
            <div className="application-mobile-card__updated">
              <Icon name="calendar" size={14} />
              Updated {application.updated}
            </div>
          </article>
        ))}
      </div>
    </section>
  )
}

export default RecentApplications
