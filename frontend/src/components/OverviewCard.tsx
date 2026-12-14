import type { IconName } from './Icon'
import Icon from './Icon'
import './OverviewCard.css'

interface OverviewCardProps {
  label: string
  value: number | null
  detail: string
  icon: IconName
  tone: 'navy' | 'amber' | 'green' | 'violet'
}

function OverviewCard({ label, value, detail, icon, tone }: OverviewCardProps) {
  return (
    <article className="overview-card">
      <div className="overview-card__top">
        <span className="overview-card__label">{label}</span>
        <span className={`overview-card__icon overview-card__icon--${tone}`}>
          <Icon name={icon} size={18} />
        </span>
      </div>
      <div className="overview-card__value">
        {value === null ? '—' : value.toString().padStart(2, '0')}
      </div>
      <div className="overview-card__detail">{detail}</div>
    </article>
  )
}

export default OverviewCard
